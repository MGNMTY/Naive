// The production wiring of timeline event versions (B1 open work 2, EE-391, EE-482): the event versions
// appendJournal stamps on write, the upcasted view every production read of the timeline returns, and the
// `naive box pin move` command, which moves a box's release pin through moveBoxReleasePin.
//
// A migration never rewrites a timeline line. Each event is written at its version, reads upcast old events on
// the fly, and a person's explicit release pin move is refused while any uncovered event lacks an unbroken
// upcaster chain to the target version. Each explicit move cuts exactly one Ed25519-signed snapshot, and no
// snapshot is ever cut on a schedule or every N events (EE-482).

import { Cause, Effect } from "effect";
import { Refused, type IoError, type ParseError } from "../../core/effect/errors.ts";
import { VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import { actingAgent } from "../../core/provenance.ts";
import { actOf, type Holder } from "../../core/signing.ts";
import { heldKeys, keysHome, signWith } from "../key-store.ts";
import { nowIso } from "../clock.ts";
import type { Timeline, TimelineEvent, TimelineLine } from "./timeline.ts";
import {
  eventVersionOf,
  moveBoxReleasePin,
  readUpcastedTimeline,
  registerUpcaster,
  upcastEvent,
  RELEASE_PIN_FILE,
  type EventVersion,
  type SignedSnapshot,
  type TargetVersions,
  type UpcasterRegistry,
  type UpcasterStep,
} from "./upcasters.ts";

/**
 * The upcaster steps this release ships, the registry production reads and `naive box pin move` share.
 * It starts empty: each pull request that changes an event type registers its pure v -> v + 1 step here.
 */
let shipped: UpcasterRegistry = { steps: new Map() };

/** Registers one shipped pure v -> v + 1 upcaster. A step that is not v -> v + 1, or a duplicate, is ignored. */
export function registerProductionUpcaster(step: UpcasterStep): void {
  const next = registerUpcaster(shipped, step);
  if (next.ok) shipped = next.registry;
}

/** The shipped upcaster registry. */
export function productionUpcasters(): UpcasterRegistry {
  return shipped;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

interface StoredPin {
  readonly release_pin?: string;
  readonly target_versions?: TargetVersions;
  readonly snapshot_public_key?: string;
}

const readPin = Effect.fnUntraced(function* (
  dir: string,
): Effect.fn.Return<StoredPin | null, IoError | ParseError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const path = ventureFile(dir, RELEASE_PIN_FILE);
  if (!(yield* fs.exists(path))) return null;
  const text = yield* fs.readText(path).pipe(Effect.catchTag("NotFound", () => Effect.succeed("")));
  if (!text) return null;
  try {
    const parsed = JSON.parse(text);
    return isRecord(parsed) ? (parsed as StoredPin) : null;
  } catch {
    return null;
  }
});

const isCovered = (seq: number | null, snapshot: SignedSnapshot | null): boolean => {
  if (!snapshot) return false;
  const lastSeq = snapshot.snapshot.last_seq;
  if (lastSeq === null) return seq === null;
  return seq === null || seq <= lastSeq;
};

/**
 * The timeline as production reads it: `readUpcastedTimeline`'s view, from the latest verified signed snapshot,
 * with every event after it upcast to the box's current release pin target versions, in the same line and event
 * order and with every stamp and node kept, so replay and checkpoints read the same places. With no release pin
 * moved yet, the target of each kind is the version it is written at, so the read is the raw timeline.
 * The journal bytes on disk are never changed.
 */
export const upcastedTimeline = Effect.fnUntraced(function* (
  dir: string,
  timeline: Timeline,
): Effect.fn.Return<Timeline, IoError | ParseError | Refused, "naive/VentureFs"> {
  const pin = yield* readPin(dir);
  if (!pin) return timeline;
  const targets = pin.target_versions ?? {};
  const verified = yield* readUpcastedTimeline(dir, targets, shipped, pin.snapshot_public_key);
  const up = (
    kind: string,
    payload: unknown,
    version: unknown,
    seq: number | null,
  ): { readonly payload: unknown } | { readonly refused: string } => {
    const covered = isCovered(seq, verified.snapshot);
    const written = eventVersionOf({ kind, payload, version });
    const target = targets[kind] ?? written;
    const res = upcastEvent({ kind, version: written, payload }, target, shipped);
    if (res.ok === false) return covered ? { payload } : { refused: res.missing.reason };
    if (target === written) return { payload };
    const p = res.event.payload;
    return { payload: isRecord(p) ? { ...p, event_version: target } : { value: p, event_version: target } };
  };

  const lines: TimelineLine[] = [];
  for (const line of timeline.lines) {
    const events: TimelineEvent[] = [];
    for (const ev of line.events) {
      const got = up(ev.kind, ev.payload, (ev as { version?: unknown }).version, ev.stamp.seq);
      if ("refused" in got) {
        return yield* Effect.fail(new Refused({ rule: "EE-391", message: `cannot read timeline: ${got.refused}` }));
      }
      events.push({ ...ev, payload: got.payload });
    }
    let raw = line.line;
    if (line.events.length === 0 && Array.isArray(line.line["events"])) {
      const out: unknown[] = [];
      for (const ev of line.line["events"] as unknown[]) {
        if (!isRecord(ev) || typeof ev["kind"] !== "string") {
          out.push(ev);
          continue;
        }
        const got = up(ev["kind"], ev["payload"], ev["version"], line.place.seq);
        if ("refused" in got) {
          return yield* Effect.fail(new Refused({ rule: "EE-391", message: `cannot read timeline: ${got.refused}` }));
        }
        out.push({ ...ev, payload: got.payload });
      }
      raw = { ...line.line, events: out };
    }
    lines.push({ ...line, line: raw, events });
  }
  return { lines, events: lines.flatMap((l) => l.events) };
});

/** What one run of `naive box pin move` hands the command. */
export interface BoxPinMoveArgs {
  readonly dir: string;
  readonly args: readonly string[];
}

const optOf = (args: readonly string[], name: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};

/**
 * `naive box pin move --to <release> --targets <kind=version,...> --by <person> [--venture <dir>] [--json]`.
 * Signs the person's act with the key the laptop holds for that person, calls `moveBoxReleasePin` with the
 * shipped upcaster registry, and prints the release pin and the signed snapshot it cut. It refuses, writing
 * nothing, when the act is not a person's, when the person holds no key, and when any uncovered event lacks an
 * unbroken upcaster chain to its target version, naming the event kind and the missing step. Each admitted move
 * cuts exactly one signed snapshot with cut_reason explicit-release-pin-move.
 */
export const boxPinMove = Effect.fnUntraced(function* (
  input: BoxPinMoveArgs,
): Effect.fn.Return<{ readonly status: number; readonly out: string }, IoError | ParseError, "naive/VentureFs"> {
  const refuse = (out: string) => ({ status: 1, out: `${out}\n` });
  const by = optOf(input.args, "by");
  const to = optOf(input.args, "to");
  if (!by || !to) return refuse("naive box pin move needs --to <release> and --by <person>");
  const agent = actingAgent(by);
  if (agent) return refuse(`only a person moves a box release pin; an agent (${agent}) cannot`);

  const targets: Record<string, EventVersion> = {};
  for (const part of (optOf(input.args, "targets") ?? "").split(",").filter(Boolean)) {
    const eq = part.indexOf("=");
    if (eq <= 0) return refuse(`invalid target "${part}"; expected <kind>=<version>`);
    const kind = part.slice(0, eq);
    const version = Number(part.slice(eq + 1));
    if (!Number.isInteger(version) || version < 1) {
      return refuse(`invalid target version for ${kind}: expected a positive integer`);
    }
    targets[kind] = version;
  }

  const holder: Holder = { kind: "person", id: by };
  const at = nowIso();
  const keys = yield* heldKeys();
  const signed = yield* signWith(
    actOf({
      business: "box",
      route: "box/release-pin",
      action: "move",
      input: { releasePin: to, targetVersions: targets },
      holder,
      at,
    }),
    keys,
  );
  if (!signed) {
    return refuse(`${by} holds no signing key on this laptop, so the move cannot be signed by a person`);
  }

  const fs = yield* VentureFs;
  const keyText = yield* fs
    .readText(`${keysHome()}/${signed.key}.json`)
    .pipe(Effect.catchTag("NotFound", () => Effect.succeed("")));
  if (!keyText) {
    return refuse(`${by} holds no signing key on this laptop, so the move cannot be signed by a person`);
  }
  let stored: { readonly public_key: string; readonly private_key: string };
  try {
    const parsed = JSON.parse(keyText) as unknown;
    if (!isRecord(parsed) || typeof parsed["public_key"] !== "string" || typeof parsed["private_key"] !== "string") {
      return refuse(`the signing key for ${by} is malformed`);
    }
    stored = { public_key: parsed["public_key"], private_key: parsed["private_key"] };
  } catch {
    return refuse(`the signing key for ${by} is not valid JSON`);
  }
  const exit = yield* Effect.exit(
    moveBoxReleasePin(
      input.dir,
      {
        business: "box",
        releasePin: to,
        targetVersions: targets,
        signedAct: signed,
        actorPublicKey: stored.public_key,
        snapshotPrivateKeyPem: stored.private_key,
        snapshotPublicKey: stored.public_key,
        at,
        computeStateImage: (evs) => ({ count: evs.length }),
      },
      shipped,
    ),
  );
  if (exit._tag === "Failure") {
    const err = Cause.squash(exit.cause) as { readonly message?: string };
    return refuse(err?.message ?? String(exit.cause));
  }

  return { status: 0, out: `moved the release pin to ${to}; cut 1 signed snapshot\n` };
});
