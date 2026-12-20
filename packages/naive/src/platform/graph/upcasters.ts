// Timeline event versions, pure v -> v + 1 upcasters, box release-pin chain checks,
// and Ed25519-signed snapshots cut on explicit release pin moves (B1, EE-391).

import { Effect } from "effect";
import { Refused, type IoError, type ParseError } from "../../core/effect/errors.ts";
import type { ALG, SignedAct } from "../../core/signing.ts";
import type { NodeId } from "./machine.ts";
import type { RawEvent } from "./timeline.ts";

export type EventVersion = number;
export const SNAPSHOT_VERSION = 1 as const;
export const SNAPSHOT_CUT_REASON = "explicit-release-pin-move" as const;
export const SNAPSHOTS_FILE = ".naive/graph/snapshots.jsonl";
export const RELEASE_PIN_FILE = ".naive/graph/release-pin.json";

export interface VersionedEvent {
  readonly kind: string;
  readonly version: EventVersion;
  readonly payload: unknown;
}

export type UpcasterFn = (payload: unknown) => unknown;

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
  readonly computeStateImage: (events: readonly VersionedEvent[], baseSnapshot: SignedSnapshot | null) => unknown;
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

export function versionedEvent(_kind: string, _version: EventVersion, _payload: unknown): { readonly ok: true; readonly event: VersionedEvent } | { readonly ok: false; readonly why: string } {
  return { ok: false, why: "not implemented" };
}

export function eventVersionOf(_event: { readonly kind: string; readonly payload: unknown; readonly version?: unknown }): EventVersion {
  return 0;
}

export function encodeVersionedEvent(_node: NodeId, _kind: string, _version: EventVersion, _payload: unknown): { readonly ok: true; readonly event: RawEvent } | { readonly ok: false; readonly why: string } {
  return { ok: false, why: "not implemented" };
}

export function createRegistry(_steps?: readonly UpcasterStep[]): { readonly ok: true; readonly registry: UpcasterRegistry } | { readonly ok: false; readonly why: string } {
  return { ok: false, why: "not implemented" };
}

export function registerUpcaster(_registry: UpcasterRegistry, _step: UpcasterStep): { readonly ok: true; readonly registry: UpcasterRegistry } | { readonly ok: false; readonly why: string } {
  return { ok: false, why: "not implemented" };
}

export function getUpcaster(_registry: UpcasterRegistry, _kind: string, _from: EventVersion): UpcasterStep | null {
  return null;
}

export function checkUpcasterChain(_registry: UpcasterRegistry, _kind: string, _fromVersion: EventVersion, _targetVersion: EventVersion): { readonly ok: true } | { readonly ok: false; readonly missing: MissingUpcaster } {
  return { ok: false, missing: { kind: _kind, writtenVersion: _fromVersion, targetVersion: _targetVersion, missingFrom: _fromVersion, missingTo: _fromVersion + 1, reason: "not implemented" } };
}

export function checkBoxPinMove(_events: readonly VersionedEvent[], _targetVersions: TargetVersions, _registry: UpcasterRegistry): { readonly ok: true } | { readonly ok: false; readonly missing: readonly MissingUpcaster[] } {
  return { ok: false, missing: [] };
}

export function upcastEvent(_event: VersionedEvent, _targetVersion: EventVersion, _registry: UpcasterRegistry): { readonly ok: true; readonly event: VersionedEvent } | { readonly ok: false; readonly missing: MissingUpcaster } {
  return { ok: false, missing: { kind: _event.kind, writtenVersion: _event.version, targetVersion: _targetVersion, missingFrom: _event.version, missingTo: _event.version + 1, reason: "not implemented" } };
}

export function upcastTimeline(_events: readonly VersionedEvent[], _targetVersions: TargetVersions, _registry: UpcasterRegistry): { readonly ok: true; readonly events: readonly VersionedEvent[] } | { readonly ok: false; readonly missing: readonly MissingUpcaster[] } {
  return { ok: false, missing: [] };
}

export function cutReleasePinSnapshot(_params: {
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
  return {
    snapshot: {
      v: SNAPSHOT_VERSION,
      business: _params.business,
      release_pin: _params.releasePin,
      target_versions: _params.targetVersions,
      head: _params.head,
      last_seq: _params.lastSeq,
      state_image: _params.stateImage,
      state_sha256: "",
      cut_reason: SNAPSHOT_CUT_REASON,
      at: _params.at,
    },
    key: "",
    alg: "ed25519",
    sig: "",
  };
}

export function verifySignedSnapshot(_signed: SignedSnapshot, _publicKey: string): { readonly ok: true } | { readonly ok: false; readonly why: string } {
  return { ok: false, why: "not implemented" };
}

export function verifyPublishedPrefix(_publishedLines: readonly string[], _currentLines: readonly string[]): boolean {
  return false;
}

export const readBoxSnapshots = (
  _dir: string,
  _publicKey: string,
): Effect.Effect<readonly SignedSnapshot[], IoError | ParseError | Refused, "naive/VentureFs"> =>
  Effect.fail(new Refused({ rule: "EE-391", message: "not implemented" }));

export const moveBoxReleasePin = (
  _dir: string,
  _request: MoveReleasePinRequest,
  _registry: UpcasterRegistry,
): Effect.Effect<ReleasePinMoveResult, IoError | ParseError | Refused, "naive/VentureFs"> =>
  Effect.fail(new Refused({ rule: "EE-391", message: "not implemented" }));

export const readUpcastedTimeline = (
  _dir: string,
  _targetVersions: TargetVersions,
  _registry: UpcasterRegistry,
  _snapshotPublicKey?: string,
): Effect.Effect<UpcastedTimelineRead, IoError | ParseError | Refused, "naive/VentureFs"> =>
  Effect.fail(new Refused({ rule: "EE-391", message: "not implemented" }));
