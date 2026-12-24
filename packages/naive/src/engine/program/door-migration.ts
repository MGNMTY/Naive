// Wiring B1 R5 into the door, the run start and the retire guard (build spec b1-wire-door-migration).
// version-pin.ts holds the R5 rules over in-memory state (writeThroughDoor, startPinnedRun, retireVersion). The Layer A
// store and door migration live in records/door-migration-store.ts so router/router.ts reaches them without crossing
// layers; this module wires startPinnedRun, endPinnedRun and retireVersion onto those files for engine/program/run.ts.

import { Effect } from "effect";
import type { Scope } from "effect/Scope";
import type { IoError, ParseError } from "../../core/effect/errors.ts";
import { writeJson } from "../../core/effect/fs.ts";
import { lockFile } from "../../core/provenance.ts";
import type { RecordSchemaVersion } from "../../records/schema-version.ts";
import {
  DoorMigrationRefused,
  migrateDoorWrite,
  readRecordSchemaPins,
  readRecordSchemaVersions,
  RECORD_SCHEMA_PINS,
  RECORD_SCHEMA_VERSIONS,
  recordSchemaPinsFile,
  recordSchemaVersionsFile,
  registeredRecordSchemaMigrations,
  registerRecordSchemaMigration,
  runOfSession,
  type DoorWrite,
  type RecordSchemaPins,
  type RecordSchemaVersions,
} from "../../records/door-migration-store.ts";
import {
  endPinnedRun,
  retireVersion,
  startPinnedRun,
  VersionInUse,
  type VersionPinState,
} from "./version-pin.ts";

export {
  DoorMigrationRefused,
  migrateDoorWrite,
  RECORD_SCHEMA_PINS,
  RECORD_SCHEMA_VERSIONS,
  recordSchemaPinsFile,
  recordSchemaVersionsFile,
  registeredRecordSchemaMigrations,
  registerRecordSchemaMigration,
  runOfSession,
  type DoorWrite,
  type RecordSchemaPins,
  type RecordSchemaVersions,
};

const toVersionPinState = (versions: RecordSchemaVersions, pins: RecordSchemaPins): VersionPinState => {
  const schemas = new Map<string, Map<number, RecordSchemaVersion>>();
  for (const [type, byVersion] of Object.entries(versions.schemas)) {
    const inner = new Map<number, RecordSchemaVersion>();
    for (const [verKey, schema] of Object.entries(byVersion)) {
      const version = Number(verKey);
      if (Number.isFinite(version)) inner.set(version, { type, version, schema });
    }
    schemas.set(type, inner);
  }
  const liveRuns = new Map<string, number>();
  for (const [runId, version] of Object.entries(pins)) {
    liveRuns.set(runId, version);
  }
  return {
    current: versions.current,
    loaded: new Set(versions.loaded),
    schemas,
    migrations: registeredRecordSchemaMigrations(),
    liveRuns,
    records: new Map(),
    timeline: [],
    derivedCache: new Map(),
  };
};

const pinsFromState = (state: VersionPinState): RecordSchemaPins => {
  const out: Record<string, number> = {};
  for (const [runId, version] of state.liveRuns.entries()) {
    out[runId] = version;
  }
  return out;
};

/** Holds the one pins file while a run changes it, because runs of several subjects start and end side by side. */
const holdPins = (dir: string) => lockFile(`${recordSchemaPinsFile(dir)}.lock`);

/**
 * The run start (runProgram in engine/program/run.ts) pins the run to the venture's current record schema version
 * (version-pin.ts, startPinnedRun) and records the pin in .naive/record-schema-pins.json. A run already pinned keeps
 * the version it started on, so a resume after a publish stays on its old version. Answers the pinned version.
 */
export const pinRunSchemaVersion = Effect.fn("door-migration.pinRunSchemaVersion")(function* (
  dir: string,
  runId: string,
): Effect.fn.Return<number, IoError | ParseError, "kernel/Files" | Scope> {
  yield* holdPins(dir);
  const pins = yield* readRecordSchemaPins(dir);
  if (Object.hasOwn(pins, runId)) return pins[runId]!;
  const versions = yield* readRecordSchemaVersions(dir);
  const { state, pinnedVersion } = startPinnedRun(toVersionPinState(versions, pins), runId);
  yield* writeJson(recordSchemaPinsFile(dir), pinsFromState(state));
  return pinnedVersion;
}, Effect.scoped);

/**
 * The run end (runProgram, once the workflow finishes) drops the run's pin, so a version no live run pins can retire.
 * A run with no pin is left alone.
 */
export const unpinRunSchemaVersion = Effect.fn("door-migration.unpinRunSchemaVersion")(function* (
  dir: string,
  runId: string,
): Effect.fn.Return<void, IoError | ParseError, "kernel/Files" | Scope> {
  yield* holdPins(dir);
  const pins = yield* readRecordSchemaPins(dir);
  if (!Object.hasOwn(pins, runId)) return;
  const versions = yield* readRecordSchemaVersions(dir);
  const next = endPinnedRun(toVersionPinState(versions, pins), runId);
  yield* writeJson(recordSchemaPinsFile(dir), pinsFromState(next));
}, Effect.scoped);

/**
 * Retires (unloads) an old record schema version once no live run pins it (version-pin.ts, retireVersion): fails with
 * VersionInUse naming the live runs while any live run pins it, and always refuses to retire the current version.
 */
export const retireRecordSchemaVersion = Effect.fn("door-migration.retireRecordSchemaVersion")(function* (
  dir: string,
  version: number,
): Effect.fn.Return<readonly number[], VersionInUse | IoError | ParseError, "kernel/Files"> {
  const [versions, pins] = yield* Effect.all([readRecordSchemaVersions(dir), readRecordSchemaPins(dir)]);
  const next = yield* retireVersion(toVersionPinState(versions, pins), version);
  const loaded = [...next.loaded].sort((a, b) => a - b);
  yield* writeJson(recordSchemaVersionsFile(dir), { ...versions, loaded });
  return loaded;
});
