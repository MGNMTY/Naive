// B1 R5 version pinning: publish migration acts, door write-migration, retire guard, and code-hash derived cache keys.
import { Data, Effect } from "effect";
import {
  BreakingSchemaChange,
  RecordDecodeError,
  SchemaMigrationMissing,
  type RecordMigration,
  type RecordSchemaVersion,
} from "../../records/schema-version.ts";

export class VersionInUse extends Data.TaggedError("VersionInUse")<{
  readonly version: number;
  readonly liveRuns: readonly string[];
  readonly message: string;
}> {}

export class VersionNotLoaded extends Data.TaggedError("VersionNotLoaded")<{
  readonly version: number;
  readonly loaded: readonly number[];
  readonly message: string;
}> {}

export interface StoredRecord {
  readonly id: string;
  readonly type: string;
  readonly version: number;
  readonly data: Readonly<Record<string, unknown>>;
  readonly basedOn?: string;
}

export type TimelineEntry =
  | {
      readonly kind: "record";
      readonly id: string;
      readonly type: string;
      readonly version: number;
      readonly data: Readonly<Record<string, unknown>>;
      readonly basedOn?: string;
    }
  | {
      readonly kind: "schema-migration";
      readonly type: string;
      readonly from: number;
      readonly to: number;
      readonly migratedIds: readonly string[];
    };

export interface DerivedCacheEntry {
  readonly key: string;
  readonly moduleId: string;
  readonly codeHash: string;
  readonly inputsHash: string;
  readonly value: unknown;
}

export interface VersionPinState {
  readonly current: number;
  readonly loaded: ReadonlySet<number>;
  readonly schemas: ReadonlyMap<string, ReadonlyMap<number, RecordSchemaVersion>>;
  readonly migrations: readonly RecordMigration[];
  readonly liveRuns: ReadonlyMap<string, number>;
  readonly records: ReadonlyMap<string, StoredRecord>;
  readonly timeline: readonly TimelineEntry[];
  readonly derivedCache: ReadonlyMap<string, DerivedCacheEntry>;
}

export function initVersionPinState(initial: {
  readonly current: number;
  readonly schemas: readonly RecordSchemaVersion[];
  readonly migrations?: readonly RecordMigration[];
}): VersionPinState {
  return {
    current: initial.current,
    loaded: new Set(),
    schemas: new Map(),
    migrations: initial.migrations ?? [],
    liveRuns: new Map(),
    records: new Map(),
    timeline: [],
    derivedCache: new Map(),
  };
}

export function startPinnedRun(state: VersionPinState, _runId: string): { readonly state: VersionPinState; readonly pinnedVersion: number } {
  return { state, pinnedVersion: 0 };
}

export function endPinnedRun(state: VersionPinState, _runId: string): VersionPinState {
  return state;
}

export function canRetireVersion(
  _state: VersionPinState,
  _version: number,
): { readonly allowed: true } | { readonly allowed: false; readonly reason: string; readonly liveRuns: readonly string[] } {
  return { allowed: false, reason: "not implemented", liveRuns: [] };
}

export const retireVersion = Effect.fn("version-pin.retireVersion")(function* (
  _state: VersionPinState,
  version: number,
): Effect.fn.Return<VersionPinState, VersionInUse> {
  return yield* new VersionInUse({ version, liveRuns: [], message: "not implemented" });
});

export const publishSchemaVersion = Effect.fn("version-pin.publishSchemaVersion")(function* (
  _state: VersionPinState,
  next: RecordSchemaVersion,
  _newMigrations: readonly RecordMigration[] = [],
): Effect.fn.Return<VersionPinState, BreakingSchemaChange | SchemaMigrationMissing | RecordDecodeError> {
  return yield* new BreakingSchemaChange({
    type: next.type,
    fromVersion: 0,
    toVersion: next.version,
    reasons: ["not implemented"],
    message: "not implemented",
  });
});

export const writeThroughDoor = Effect.fn("version-pin.writeThroughDoor")(function* (
  _state: VersionPinState,
  _write: {
    readonly runId: string;
    readonly recordId: string;
    readonly type: string;
    readonly payload: Readonly<Record<string, unknown>>;
    readonly basedOn?: string;
  },
): Effect.fn.Return<
  { readonly state: VersionPinState; readonly stored: StoredRecord; readonly migratedFrom?: number },
  VersionNotLoaded | SchemaMigrationMissing | RecordDecodeError
> {
  return yield* new VersionNotLoaded({ version: 0, loaded: [], message: "not implemented" });
});

export function codeHash(_source: string): string {
  return "";
}

export function derivedCacheKey(_moduleId: string, _inputsHash: string, _moduleCodeHash: string): string {
  return "";
}

export function readDerived<T>(
  state: VersionPinState,
  request: {
    readonly moduleId: string;
    readonly inputsHash: string;
    readonly moduleSource: string;
    readonly compute: () => T;
  },
): { readonly state: VersionPinState; readonly value: T; readonly hit: boolean; readonly key: string; readonly codeHash: string } {
  return { state, value: request.compute(), hit: false, key: "", codeHash: "" };
}
