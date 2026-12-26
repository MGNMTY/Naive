// Timeline event versions, pure v -> v + 1 upcasters, box release-pin chain checks,
// and Ed25519-signed snapshots cut on explicit release pin moves (B1, EE-391).
//
// A migration never rewrites a timeline line. Each event type is versioned on write as a positive
// integer (legacy lines without a version default to v1). Upcasters are pure functions from v to
// v + 1. Moving a box's release pin checks that every event not covered by an earlier verified
// signed snapshot has an unbroken upcaster chain to the target version, refuses the move naming
// the missing link when any version lacks one, and cuts an Ed25519-signed snapshot with a state
// image on the explicit release pin move (periodic snapshots are deferred unless replay latency
// later warrants them). Prior journal lines are never touched, so published checkpoints remain
// an exact prefix of the timeline.

import { createPrivateKey, createPublicKey, sign, verify } from "node:crypto";
import { Effect } from "effect";
import { ParseError, Refused, type IoError } from "../../core/effect/errors.ts";
import { sha256 } from "../../core/line-hash.ts";
import { ALG, canonical, keyIdOf, verifyAct, type SignedAct } from "../../core/signing.ts";
import { appendSnapshotLine, readSnapshotLog, RELEASE_PIN_FILE, SNAPSHOTS_FILE, writeReleasePinRecord } from "../../core/snapshot-port.ts";
import type { NodeId } from "../../../../kernel/src/machine/machine.ts";
import { headOf, readTimeline, type RawEvent, type TimelineEvent } from "./timeline.ts";

export type EventVersion = number;
export const SNAPSHOT_VERSION = 1 as const;
export const SNAPSHOT_CUT_REASON = "explicit-release-pin-move" as const;
export { RELEASE_PIN_FILE, SNAPSHOTS_FILE };

export interface VersionedEvent {
  readonly kind: string;
  readonly version: EventVersion;
  readonly payload: unknown;
}

export type UpcasterFn = (_payload: unknown) => unknown;

export interface UpcasterStep {
  readonly kind: string;
  readonly from: EventVersion;
  readonly to: EventVersion;
  readonly upcast: UpcasterFn;
}

export interface UpcasterRegistry {
  readonly steps: ReadonlyMap<string, UpcasterStep>;
}

export type TargetVersions = Readonly<Record<string, EventVersion>>;

export interface MissingUpcaster {
  readonly kind: string;
  readonly writtenVersion: EventVersion;
  readonly targetVersion: EventVersion;
  readonly missingFrom: EventVersion;
  readonly missingTo: EventVersion;
  readonly reason: string;
}

export interface SnapshotBody {
  readonly v: typeof SNAPSHOT_VERSION;
  readonly business: string;
  readonly release_pin: string;
  readonly target_versions: TargetVersions;
  readonly head: string;
  readonly last_seq: number | null;
  readonly state_image: unknown;
  readonly state_sha256: string;
  readonly cut_reason: typeof SNAPSHOT_CUT_REASON;
  readonly at: string;
}

export interface SignedSnapshot {
  readonly snapshot: SnapshotBody;
  readonly key: string;
  readonly alg: typeof ALG;
  readonly sig: string;
}

export interface MoveReleasePinRequest {
  readonly business: string;
  readonly releasePin: string;
  readonly targetVersions: TargetVersions;
  readonly signedAct: SignedAct;
  readonly actorPublicKey: string;
  readonly snapshotPrivateKeyPem: string;
  readonly snapshotPublicKey: string;
  readonly at: string;
  readonly computeStateImage: (_events: readonly VersionedEvent[], _baseSnapshot: SignedSnapshot | null) => unknown;
}

export interface ReleasePinMoveResult {
  readonly releasePin: string;
  readonly snapshot: SignedSnapshot;
  readonly upcastedCount: number;
  readonly retiredCount: number;
}

export interface UpcastedTimelineRead {
  readonly snapshot: SignedSnapshot | null;
  readonly events: readonly VersionedEvent[];
  readonly head: string;
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isPositiveInt = (v: unknown): v is number => typeof v === "number" && Number.isInteger(v) && v >= 1;
const stepKey = (kind: string, from: EventVersion): string => `${kind}@${from}`;
const publicKeyObject = (publicKey: string) => createPublicKey({ key: Buffer.from(publicKey, "base64"), format: "der", type: "spki" });

/** Validates and constructs a versioned event. */
export function versionedEvent(
  kind: string,
  version: EventVersion,
  payload: unknown,
): { readonly ok: true; readonly event: VersionedEvent } | { readonly ok: false; readonly why: string } {
  if (typeof kind !== "string" || kind.trim().length === 0) return { ok: false, why: "event kind must be a non-empty string" };
  if (!isPositiveInt(version)) return { ok: false, why: "event version must be a positive integer" };
  return { ok: true, event: { kind, version, payload } };
}

/** Reads an event's written version, defaulting unversioned legacy lines to v1. */
export function eventVersionOf(event: { readonly kind: string; readonly payload: unknown; readonly version?: unknown }): EventVersion {
  if (isPositiveInt(event.version)) return event.version;
  if (isRecord(event.payload) && isPositiveInt(event.payload["event_version"])) return event.payload["event_version"];
  return 1;
}

/** Encodes a versioned event as a RawEvent suitable for appendLine without rewriting timeline.ts. */
export function encodeVersionedEvent(
  node: NodeId,
  kind: string,
  version: EventVersion,
  payload: unknown,
): { readonly ok: true; readonly event: RawEvent } | { readonly ok: false; readonly why: string } {
  const checked = versionedEvent(kind, version, payload);
  if (checked.ok === false) return checked;
  const stampedPayload = isRecord(payload)
    ? { ...payload, event_version: version }
    : { value: payload, event_version: version };
  return { ok: true, event: { node, kind, payload: stampedPayload } };
}

/** Creates an immutable upcaster registry from zero or more pure v -> v + 1 steps. */
export function createRegistry(
  steps: readonly UpcasterStep[] = [],
): { readonly ok: true; readonly registry: UpcasterRegistry } | { readonly ok: false; readonly why: string } {
  let registry: UpcasterRegistry = { steps: new Map() };
  for (const step of steps) {
    const next = registerUpcaster(registry, step);
    if (next.ok === false) return next;
    registry = next.registry;
  }
  return { ok: true, registry };
}

/** Registers one pure v -> v + 1 upcaster step, returning a new registry. */
export function registerUpcaster(
  registry: UpcasterRegistry,
  step: UpcasterStep,
): { readonly ok: true; readonly registry: UpcasterRegistry } | { readonly ok: false; readonly why: string } {
  if (typeof step.kind !== "string" || step.kind.trim().length === 0) {
    return { ok: false, why: "upcaster kind must be a non-empty string" };
  }
  if (!isPositiveInt(step.from) || !isPositiveInt(step.to)) {
    return { ok: false, why: "upcaster versions must be positive integers" };
  }
  if (step.to !== step.from + 1) {
    return { ok: false, why: `upcaster for ${step.kind} must step from v to v + 1, got v${step.from} -> v${step.to}` };
  }
  const key = stepKey(step.kind, step.from);
  if (registry.steps.has(key)) {
    return { ok: false, why: `duplicate upcaster for ${step.kind} at v${step.from}` };
  }
  const next = new Map(registry.steps);
  next.set(key, step);
  return { ok: true, registry: { steps: next } };
}

/** Looks up the v -> v + 1 upcaster for (kind, from), or null when none is registered. */
export function getUpcaster(registry: UpcasterRegistry, kind: string, from: EventVersion): UpcasterStep | null {
  return registry.steps.get(stepKey(kind, from)) ?? null;
}

/** Verifies an unbroken v -> v + 1 chain from fromVersion to targetVersion for one event kind. */
export function checkUpcasterChain(
  registry: UpcasterRegistry,
  kind: string,
  fromVersion: EventVersion,
  targetVersion: EventVersion,
): { readonly ok: true } | { readonly ok: false; readonly missing: MissingUpcaster } {
  if (!isPositiveInt(fromVersion) || !isPositiveInt(targetVersion)) {
    return {
      ok: false,
      missing: {
        kind,
        writtenVersion: fromVersion,
        targetVersion,
        missingFrom: fromVersion,
        missingTo: targetVersion,
        reason: `invalid version range for ${kind}: v${fromVersion} -> v${targetVersion}`,
      },
    };
  }
  if (targetVersion < fromVersion) {
    return {
      ok: false,
      missing: {
        kind,
        writtenVersion: fromVersion,
        targetVersion,
        missingFrom: fromVersion,
        missingTo: targetVersion,
        reason: `cannot downgrade ${kind} from v${fromVersion} to v${targetVersion}`,
      },
    };
  }
  for (let w = fromVersion; w < targetVersion; w++) {
    if (getUpcaster(registry, kind, w) === null) {
      return {
        ok: false,
        missing: {
          kind,
          writtenVersion: fromVersion,
          targetVersion,
          missingFrom: w,
          missingTo: w + 1,
          reason: `missing upcaster for ${kind} (written at v${fromVersion}, target v${targetVersion}): missing step v${w} -> v${w + 1}`,
        },
      };
    }
  }
  return { ok: true };
}

/** Verifies that every event has an unbroken upcaster chain to its target version (Upcast-nocheck guard). */
export function checkBoxPinMove(
  events: readonly VersionedEvent[],
  targetVersions: TargetVersions,
  registry: UpcasterRegistry,
): { readonly ok: true } | { readonly ok: false; readonly missing: readonly MissingUpcaster[] } {
  const missing: MissingUpcaster[] = [];
  const seen = new Set<string>();
  for (const ev of events) {
    const target = targetVersions[ev.kind] ?? ev.version;
    const res = checkUpcasterChain(registry, ev.kind, ev.version, target);
    if (res.ok === false) {
      const dedup = `${res.missing.kind}@${res.missing.missingFrom}->${res.missing.missingTo}`;
      if (!seen.has(dedup)) {
        seen.add(dedup);
        missing.push(res.missing);
      }
    }
  }
  return missing.length === 0 ? { ok: true } : { ok: false, missing };
}

/** Purely upcasts a single event on read through the v -> v + 1 chain without mutating its input. */
export function upcastEvent(
  event: VersionedEvent,
  targetVersion: EventVersion,
  registry: UpcasterRegistry,
): { readonly ok: true; readonly event: VersionedEvent } | { readonly ok: false; readonly missing: MissingUpcaster } {
  const check = checkUpcasterChain(registry, event.kind, event.version, targetVersion);
  if (check.ok === false) return check;
  let current: unknown = structuredClone(event.payload);
  for (let w = event.version; w < targetVersion; w++) {
    const step = getUpcaster(registry, event.kind, w);
    if (!step) {
      return {
        ok: false,
        missing: {
          kind: event.kind,
          writtenVersion: event.version,
          targetVersion,
          missingFrom: w,
          missingTo: w + 1,
          reason: `missing upcaster for ${event.kind}: v${w} -> v${w + 1}`,
        },
      };
    }
    current = step.upcast(current);
  }
  return { ok: true, event: { kind: event.kind, version: targetVersion, payload: current } };
}

/** Upcasts an ordered event stream on read without mutating any input event. */
export function upcastTimeline(
  events: readonly VersionedEvent[],
  targetVersions: TargetVersions,
  registry: UpcasterRegistry,
): { readonly ok: true; readonly events: readonly VersionedEvent[] } | { readonly ok: false; readonly missing: readonly MissingUpcaster[] } {
  const checked = checkBoxPinMove(events, targetVersions, registry);
  if (checked.ok === false) return checked;
  const out: VersionedEvent[] = [];
  for (const ev of events) {
    const target = targetVersions[ev.kind] ?? ev.version;
    const up = upcastEvent(ev, target, registry);
    if (up.ok === false) return { ok: false, missing: [up.missing] };
    out.push(up.event);
  }
  return { ok: true, events: out };
}

/** Cuts an Ed25519-signed snapshot on an explicit release pin move (EE-391). */
export function cutReleasePinSnapshot(params: {
  readonly business: string;
  readonly releasePin: string;
  readonly targetVersions: TargetVersions;
  readonly head: string;
  readonly lastSeq: number | null;
  readonly stateImage: unknown;
  readonly at: string;
  readonly privateKeyPem: string;
  readonly publicKey: string;
}): SignedSnapshot {
  const stateSha = sha256(canonical(params.stateImage));
  const snapshot: SnapshotBody = {
    v: SNAPSHOT_VERSION,
    business: params.business,
    release_pin: params.releasePin,
    target_versions: { ...params.targetVersions },
    head: params.head,
    last_seq: params.lastSeq,
    state_image: params.stateImage,
    state_sha256: stateSha,
    cut_reason: SNAPSHOT_CUT_REASON,
    at: params.at,
  };
  const sig = sign(null, Buffer.from(canonical(snapshot), "utf8"), createPrivateKey(params.privateKeyPem)).toString("base64");
  return { snapshot, key: keyIdOf(params.publicKey), alg: ALG, sig };
}

/** Verifies an Ed25519-signed release-pin snapshot and its state image digest. */
export function verifySignedSnapshot(
  signed: SignedSnapshot,
  publicKey: string,
): { readonly ok: true } | { readonly ok: false; readonly why: string } {
  if (signed.alg !== ALG) return { ok: false, why: `unsupported snapshot algorithm: ${signed.alg}` };
  if (keyIdOf(publicKey) !== signed.key) return { ok: false, why: "snapshot key id does not match public key" };
  if (signed.snapshot.v !== SNAPSHOT_VERSION) return { ok: false, why: `unsupported snapshot version: ${signed.snapshot.v}` };
  if (signed.snapshot.cut_reason !== SNAPSHOT_CUT_REASON) {
    return { ok: false, why: `unexpected snapshot cut reason: ${signed.snapshot.cut_reason}` };
  }
  const expectedStateSha = sha256(canonical(signed.snapshot.state_image));
  if (expectedStateSha !== signed.snapshot.state_sha256) {
    return { ok: false, why: "snapshot state_image digest mismatch" };
  }
  try {
    const valid = verify(
      null,
      Buffer.from(canonical(signed.snapshot), "utf8"),
      publicKeyObject(publicKey),
      Buffer.from(signed.sig, "base64"),
    );
    return valid ? { ok: true } : { ok: false, why: "invalid snapshot signature" };
  } catch {
    return { ok: false, why: "malformed snapshot public key or signature" };
  }
}

/** Verifies that a published checkpoint's lines remain an exact prefix of the current journal (ChainVerifies). */
export function verifyPublishedPrefix(publishedLines: readonly string[], currentLines: readonly string[]): boolean {
  if (publishedLines.length > currentLines.length) return false;
  for (let i = 0; i < publishedLines.length; i++) {
    if (publishedLines[i] !== currentLines[i]) return false;
  }
  return true;
}

const toVersionedEvent = (ev: TimelineEvent): VersionedEvent => ({
  kind: ev.kind,
  version: eventVersionOf(ev),
  payload: ev.payload,
});

const timelineEntriesOf = (timeline: { readonly lines: readonly { readonly place: { readonly seq: number | null }; readonly line: Readonly<Record<string, unknown>>; readonly events: readonly TimelineEvent[] }[] }): readonly { readonly seq: number | null; readonly event: VersionedEvent }[] => {
  const out: { readonly seq: number | null; readonly event: VersionedEvent }[] = [];
  for (const tl of timeline.lines) {
    if (tl.events.length > 0) {
      for (const ev of tl.events) {
        out.push({ seq: ev.stamp.seq, event: toVersionedEvent(ev) });
      }
      continue;
    }
    const rawEvents = tl.line["events"];
    if (Array.isArray(rawEvents)) {
      for (const raw of rawEvents) {
        if (!isRecord(raw) || typeof raw["kind"] !== "string") continue;
        const ev = { kind: raw["kind"], payload: raw["payload"], version: raw["version"] };
        out.push({ seq: tl.place.seq, event: { kind: ev.kind, version: eventVersionOf(ev), payload: ev.payload } });
      }
    }
  }
  return out;
};

const isSeqCoveredBySnapshot = (seq: number | null, snapshot: SignedSnapshot | null): boolean => {
  if (!snapshot) return false;
  const lastSeq = snapshot.snapshot.last_seq;
  if (lastSeq === null) return seq === null;
  return seq === null || seq <= lastSeq;
};

const latestSeqOfEntries = (entries: readonly { readonly seq: number | null }[]): number | null => {
  let max: number | null = null;
  for (const entry of entries) {
    if (entry.seq !== null && (max === null || entry.seq > max)) max = entry.seq;
  }
  return max;
};

/** Reads and verifies all signed snapshots stored in the venture's snapshot log. */
export const readBoxSnapshots = Effect.fnUntraced(function* (
  dir: string,
  publicKey: string,
): Effect.fn.Return<readonly SignedSnapshot[], IoError | ParseError | Refused, "kernel/Files"> {
  const path = `${dir}/${SNAPSHOTS_FILE}`;
  const text = yield* readSnapshotLog(dir);
  if (text === null || text.trim() === "") return [];
  const out: SignedSnapshot[] = [];
  for (const [idx, rawLine] of text.split("\n").entries()) {
    const line = rawLine.trim();
    if (!line) continue;
    let parsed: unknown;
    try {
      parsed = JSON.parse(line);
    } catch (cause) {
      return yield* Effect.fail(new ParseError({ path: `${path}:${idx + 1}`, cause }));
    }
    const candidate = parsed as SignedSnapshot;
    const verified = verifySignedSnapshot(candidate, publicKey);
    if (verified.ok === false) {
      return yield* Effect.fail(new Refused({ rule: "EE-391", message: `invalid snapshot at line ${idx + 1}: ${verified.why}` }));
    }
    out.push(candidate);
  }
  return out;
});

/**
 * Moves a box's release pin on a person's signed act: verifies unbroken upcaster chains for every
 * event not covered by an earlier verified snapshot, cuts an Ed25519-signed snapshot with the
 * state image, and records the new release pin without rewriting any timeline journal line.
 */
export const moveBoxReleasePin = Effect.fnUntraced(function* (
  dir: string,
  request: MoveReleasePinRequest,
  registry: UpcasterRegistry,
): Effect.fn.Return<ReleasePinMoveResult, IoError | ParseError | Refused, "kernel/Files"> {
  if (!verifyAct(request.signedAct, request.actorPublicKey)) {
    return yield* Effect.fail(new Refused({ rule: "EE-391", message: "release pin move requires a valid signed act" }));
  }
  if (request.signedAct.act.holder.kind !== "person") {
    return yield* Effect.fail(new Refused({ rule: "EE-391", message: "only a person may move a box release pin" }));
  }

  const timeline = yield* readTimeline(dir, () => null);
  const snapshots = yield* readBoxSnapshots(dir, request.snapshotPublicKey);
  const latestSnapshot = snapshots.length > 0 ? (snapshots[snapshots.length - 1] ?? null) : null;

  const entries = timelineEntriesOf(timeline);
  const uncoveredVersioned: VersionedEvent[] = [];
  let retiredCount = 0;
  for (const entry of entries) {
    if (isSeqCoveredBySnapshot(entry.seq, latestSnapshot)) retiredCount++;
    else uncoveredVersioned.push(entry.event);
  }
  const chainCheck = checkBoxPinMove(uncoveredVersioned, request.targetVersions, registry);
  if (chainCheck.ok === false) {
    const details = chainCheck.missing.map((m) => m.reason).join("; ");
    return yield* Effect.fail(new Refused({ rule: "EE-391", message: `release pin move refused: ${details}` }));
  }

  const upcasted = upcastTimeline(uncoveredVersioned, request.targetVersions, registry);
  if (upcasted.ok === false) {
    const details = upcasted.missing.map((m) => m.reason).join("; ");
    return yield* Effect.fail(new Refused({ rule: "EE-391", message: `release pin move refused: ${details}` }));
  }

  const stateImage = request.computeStateImage(upcasted.events, latestSnapshot);
  const head = headOf(timeline.lines);
  const lastSeq = latestSeqOfEntries(entries);
  const signedSnapshot = cutReleasePinSnapshot({
    business: request.business,
    releasePin: request.releasePin,
    targetVersions: request.targetVersions,
    head,
    lastSeq,
    stateImage,
    at: request.at,
    privateKeyPem: request.snapshotPrivateKeyPem,
    publicKey: request.snapshotPublicKey,
  });

  yield* appendSnapshotLine(dir, canonical(signedSnapshot));

  const pinRecord = {
    release_pin: request.releasePin,
    target_versions: request.targetVersions,
    snapshot_head: head,
    last_seq: lastSeq,
    cut_reason: SNAPSHOT_CUT_REASON,
    at: request.at,
    moved_by: request.signedAct.act.holder.id,
    snapshot_public_key: request.snapshotPublicKey,
  };
  yield* writeReleasePinRecord(dir, pinRecord);

  return {
    releasePin: request.releasePin,
    snapshot: signedSnapshot,
    upcastedCount: upcasted.events.length,
    retiredCount,
  };
});

/** Reads a box timeline from its latest verified signed snapshot (if any) and upcasts uncovered events on the fly. */
export const readUpcastedTimeline = Effect.fnUntraced(function* (
  dir: string,
  targetVersions: TargetVersions,
  registry: UpcasterRegistry,
  snapshotPublicKey?: string,
): Effect.fn.Return<UpcastedTimelineRead, IoError | ParseError | Refused, "kernel/Files"> {
  const timeline = yield* readTimeline(dir, () => null);
  const snapshots = snapshotPublicKey ? yield* readBoxSnapshots(dir, snapshotPublicKey) : [];
  const latestSnapshot = snapshots.length > 0 ? (snapshots[snapshots.length - 1] ?? null) : null;
  const uncovered = timelineEntriesOf(timeline).filter((entry) => !isSeqCoveredBySnapshot(entry.seq, latestSnapshot)).map((entry) => entry.event);
  const upcasted = upcastTimeline(uncovered, targetVersions, registry);
  if (upcasted.ok === false) {
    const details = upcasted.missing.map((m) => m.reason).join("; ");
    return yield* Effect.fail(new Refused({ rule: "EE-391", message: `cannot read timeline: ${details}` }));
  }
  return {
    snapshot: latestSnapshot,
    events: upcasted.events,
    head: headOf(timeline.lines),
  };
});
