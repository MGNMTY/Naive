// B1 R5 version pinning (docs/master/B1-levels-0-to-6/models/version-pin/VersionPin.tla).
// Implements the four R5 guards beside pinCheck in run.ts:
//   - MigrateOn: publishSchemaVersion runs a breaking-change check and append-only migration act
//   - GuardOn: retireVersion refuses unloading any version with a live pinned run (or current)
//   - UpcastOn: writeThroughDoor migrates writes from pinned runs before gating and storing, keeping basedOn
//   - CacheKeyOn: readDerived keys cached derived values by module code hash

import { createHash } from "node:crypto";
import { Data, Effect } from "effect";
import {
  BreakingSchemaChange,
  checkSchemaEvolution,
  migrateRecord,
  RecordDecodeError,
  SchemaMigrationMissing,
  validateAgainstSchema,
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

/** Creates an initial version-pin state with the initial release version loaded. Pure. */
export function initVersionPinState(initial: {
  readonly current: number;
  readonly schemas: readonly RecordSchemaVersion[];
  readonly migrations?: readonly RecordMigration[];
}): VersionPinState {
  const schemas = new Map<string, Map<number, RecordSchemaVersion>>();
  for (const s of initial.schemas) {
    let byVer = schemas.get(s.type);
    if (!byVer) {
      byVer = new Map();
      schemas.set(s.type, byVer);
    }
    byVer.set(s.version, s);
  }
  return {
    current: initial.current,
    loaded: new Set([initial.current]),
    schemas,
    migrations: [...(initial.migrations ?? [])],
    liveRuns: new Map(),
    records: new Map(),
    timeline: [],
    derivedCache: new Map(),
  };
}

/** Starts a live run pinned to the current version (VersionPin.tla StartRun). Pure. */
export function startPinnedRun(
  state: VersionPinState,
  runId: string,
): { readonly state: VersionPinState; readonly pinnedVersion: number } {
  const liveRuns = new Map(state.liveRuns);
  liveRuns.set(runId, state.current);
  return {
    state: { ...state, liveRuns },
    pinnedVersion: state.current,
  };
}

/** Marks a live pinned run ended (VersionPin.tla EndRun). Pure. */
export function endPinnedRun(state: VersionPinState, runId: string): VersionPinState {
  const liveRuns = new Map(state.liveRuns);
  liveRuns.delete(runId);
  return { ...state, liveRuns };
}

/** Pure retire guard check (VersionPin.tla GuardOn / RunVersionLoaded). */
export function canRetireVersion(
  state: VersionPinState,
  version: number,
): { readonly allowed: true } | { readonly allowed: false; readonly reason: string; readonly liveRuns: readonly string[] } {
  if (version === state.current) {
    const pinned = [...state.liveRuns.entries()].filter(([, v]) => v === version).map(([id]) => id);
    return {
      allowed: false,
      reason: `cannot retire current version v${version}`,
      liveRuns: pinned,
    };
  }
  const pinned = [...state.liveRuns.entries()].filter(([, v]) => v === version).map(([id]) => id).sort();
  if (pinned.length > 0) {
    return {
      allowed: false,
      reason: `cannot retire v${version}: ${pinned.length} live run(s) still pinned (${pinned.join(", ")})`,
      liveRuns: pinned,
    };
  }
  return { allowed: true };
}

/**
 * Unloads an old version once no live run is pinned to it (VersionPin.tla Retire).
 * Fails with VersionInUse if any live run pins the version or if it is the current version.
 */
export const retireVersion = Effect.fn("version-pin.retireVersion")(function* (
  state: VersionPinState,
  version: number,
): Effect.fn.Return<VersionPinState, VersionInUse> {
  const check = canRetireVersion(state, version);
  if ("reason" in check) {
    return yield* new VersionInUse({
      version,
      liveRuns: check.liveRuns,
      message: check.reason,
    });
  }
  const loaded = new Set(state.loaded);
  loaded.delete(version);
  return { ...state, loaded };
});

/**
 * Publishes a new record schema version (VersionPin.tla Publish + MigrateOn):
 * 1. Verifies breaking changes carry a version bump and unbroken pure migration chain.
 * 2. Loads the new version while keeping the previous version loaded so pinned runs can drain.
 * 3. Runs a migration act over stored records of this type, appending migrated lines and one
 *    schema-migration timeline entry without mutating prior timeline lines.
 */
export const publishSchemaVersion = Effect.fn("version-pin.publishSchemaVersion")(function* (
  state: VersionPinState,
  next: RecordSchemaVersion,
  newMigrations: readonly RecordMigration[] = [],
): Effect.fn.Return<VersionPinState, BreakingSchemaChange | SchemaMigrationMissing | RecordDecodeError> {
  const allMigrations = [...state.migrations, ...newMigrations];
  const byVer = state.schemas.get(next.type);
  const prev = byVer?.get(state.current);

  if (prev) {
    const evolution = checkSchemaEvolution(prev, next, allMigrations);
    if ("reasons" in evolution) {
      return yield* new BreakingSchemaChange({
        type: next.type,
        fromVersion: prev.version,
        toVersion: next.version,
        reasons: evolution.reasons,
        message: `breaking schema change for ${next.type} (v${prev.version} -> v${next.version}): ${evolution.reasons.join("; ")}`,
      });
    }
  }

  const nextSchemas = new Map(state.schemas);
  const updatedByVer = new Map(byVer ?? []);
  updatedByVer.set(next.version, next);
  nextSchemas.set(next.type, updatedByVer);

  const loaded = new Set(state.loaded);
  loaded.add(next.version);

  const nextRecords = new Map(state.records);
  const appended: TimelineEntry[] = [];
  const migratedIds: string[] = [];

  for (const [id, rec] of state.records.entries()) {
    if (rec.type !== next.type || rec.version >= next.version) continue;
    const migratedData = yield* migrateRecord(rec.data, rec.version, next.version, next.type, allMigrations);
    const errors = validateAgainstSchema(migratedData, next.schema);
    if (errors.length > 0) {
      return yield* new RecordDecodeError({
        type: next.type,
        version: next.version,
        reasons: errors,
        message: `migrated record ${id} failed v${next.version} decode: ${errors.join("; ")}`,
      });
    }
    const updatedRec: StoredRecord = {
      id: rec.id,
      type: rec.type,
      version: next.version,
      data: migratedData,
      ...(rec.basedOn !== undefined ? { basedOn: rec.basedOn } : {}),
    };
    nextRecords.set(id, updatedRec);
    migratedIds.push(id);
    appended.push({
      kind: "record",
      id: updatedRec.id,
      type: updatedRec.type,
      version: updatedRec.version,
      data: updatedRec.data,
      ...(updatedRec.basedOn !== undefined ? { basedOn: updatedRec.basedOn } : {}),
    });
  }

  appended.push({
    kind: "schema-migration",
    type: next.type,
    from: prev?.version ?? state.current,
    to: next.version,
    migratedIds,
  });

  return {
    ...state,
    current: Math.max(state.current, next.version),
    loaded,
    schemas: nextSchemas,
    migrations: allMigrations,
    records: nextRecords,
    timeline: [...state.timeline, ...appended],
  };
});

/**
 * Door write-migration for pinned runs (VersionPin.tla RunWrite + UpcastOn):
 * Ensures the run's pinned version is still loaded, migrates writes from older pinned runs
 * to the current schema version before gating and storing, preserves basedOn, and validates
 * against the current schema (RecordReadable).
 */
export const writeThroughDoor = Effect.fn("version-pin.writeThroughDoor")(function* (
  state: VersionPinState,
  write: {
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
  const runVersion = state.liveRuns.get(write.runId);
  if (runVersion === undefined || !state.loaded.has(runVersion)) {
    return yield* new VersionNotLoaded({
      version: runVersion ?? 0,
      loaded: [...state.loaded].sort((a, b) => a - b),
      message: `run ${write.runId} is not live on a loaded version (pinned: ${runVersion ?? "none"})`,
    });
  }

  const targetVersion = state.current;
  const migratedFrom = runVersion < targetVersion ? runVersion : undefined;
  const data =
    runVersion < targetVersion
      ? yield* migrateRecord(write.payload, runVersion, targetVersion, write.type, state.migrations)
      : { ...write.payload, schema_version: targetVersion };

  const targetSchema = state.schemas.get(write.type)?.get(targetVersion);
  if (targetSchema) {
    const errors = validateAgainstSchema(data, targetSchema.schema);
    if (errors.length > 0) {
      return yield* new RecordDecodeError({
        type: write.type,
        version: targetVersion,
        reasons: errors,
        message: `write to ${write.recordId} failed v${targetVersion} decode: ${errors.join("; ")}`,
      });
    }
  }

  const stored: StoredRecord = {
    id: write.recordId,
    type: write.type,
    version: targetVersion,
    data,
    ...(write.basedOn !== undefined ? { basedOn: write.basedOn } : {}),
  };

  const nextRecords = new Map(state.records);
  nextRecords.set(write.recordId, stored);

  const entry: TimelineEntry = {
    kind: "record",
    id: stored.id,
    type: stored.type,
    version: stored.version,
    data: stored.data,
    ...(stored.basedOn !== undefined ? { basedOn: stored.basedOn } : {}),
  };

  return {
    state: {
      ...state,
      records: nextRecords,
      timeline: [...state.timeline, entry],
    },
    stored,
    ...(migratedFrom !== undefined ? { migratedFrom } : {}),
  };
});

/** Deterministic SHA-256 hex digest of a derived module's source code. Pure. */
export function codeHash(source: string): string {
  return createHash("sha256").update(source).digest("hex");
}

/** Derived cache key binding module identity, code hash, and input hash (VersionPin.tla CacheKeyOn). Pure. */
export function derivedCacheKey(moduleId: string, inputsHash: string, moduleCodeHash: string): string {
  return `${moduleId}@${moduleCodeHash}:${inputsHash}`;
}

/**
 * Reads a derived value through a code-hash keyed cache (VersionPin.tla ReadDerived + DerivedFresh).
 * Hits when both inputs and derived-module code hash match; recomputes when code changes.
 */
export function readDerived<T>(
  state: VersionPinState,
  request: {
    readonly moduleId: string;
    readonly inputsHash: string;
    readonly moduleSource: string;
    readonly compute: () => T;
  },
): {
  readonly state: VersionPinState;
  readonly value: T;
  readonly hit: boolean;
  readonly key: string;
  readonly codeHash: string;
} {
  const hash = codeHash(request.moduleSource);
  const key = derivedCacheKey(request.moduleId, request.inputsHash, hash);
  const existing = state.derivedCache.get(key);
  if (existing !== undefined) {
    return {
      state,
      value: existing.value as T,
      hit: true,
      key,
      codeHash: hash,
    };
  }
  const value = request.compute();
  const nextCache = new Map(state.derivedCache);
  nextCache.set(key, {
    key,
    moduleId: request.moduleId,
    codeHash: hash,
    inputsHash: request.inputsHash,
    value,
  });
  return {
    state: { ...state, derivedCache: nextCache },
    value,
    hit: false,
    key,
    codeHash: hash,
  };
}
