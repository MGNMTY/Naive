// Wiring B1 R5 into the door, the run start and the retire guard (build spec b1-wire-door-migration).
// version-pin.ts holds the R5 rules over in-memory state (writeThroughDoor, startPinnedRun, retireVersion). This module
// is the durable side a venture keeps on disk, so the router (router/router.ts, writeRecordEffect) and the run start
// (engine/program/run.ts, runProgram) can use those rules across processes:
//
//   - <venture>/.naive/record-schema-versions.json: the record schema versions the venture has published. Missing, the
//     venture is at schema version 1 with only version 1 loaded. Shape:
//       { "current": 2, "loaded": [1, 2],
//         "schemas": { "finance/budget": { "1": <v1 schema>, "2": <v2 schema> } },
//         "migrations": [{ "type": "finance/budget", "from": 1, "to": 2 }] }
//     A migration's body is code, registered below with registerRecordSchemaMigration.
//   - <venture>/.naive/record-schema-pins.json: the record schema version each live run pinned when it started,
//     { "<run id>": 1 }. The door reads a write's run from its provenance session, `run:<run id>/<task>`.
//
// Not built: this is the skeleton of build spec b1-wire-door-migration; every body below marked not built is the
// builder's, and neither the router nor the run start calls this module yet.

import { join } from "node:path";
import { Data, Effect } from "effect";
import type { IoError, ParseError } from "../../core/effect/errors.ts";
import type { JsonSchemaObject, RecordMigration } from "../../records/schema-version.ts";
import { VersionInUse } from "./version-pin.ts";

/** Where a venture keeps its published record schema versions, relative to the venture folder. */
export const RECORD_SCHEMA_VERSIONS = ".naive/record-schema-versions.json";
/** Where a venture keeps the record schema version each live run pinned, relative to the venture folder. */
export const RECORD_SCHEMA_PINS = ".naive/record-schema-pins.json";

export const recordSchemaVersionsFile = (dir: string): string => join(dir, RECORD_SCHEMA_VERSIONS);
export const recordSchemaPinsFile = (dir: string): string => join(dir, RECORD_SCHEMA_PINS);

/** A venture's published record schema versions, as .naive/record-schema-versions.json holds them. */
export interface RecordSchemaVersions {
  readonly current: number;
  readonly loaded: readonly number[];
  readonly schemas: Readonly<Record<string, Readonly<Record<string, JsonSchemaObject>>>>;
  readonly migrations: readonly { readonly type: string; readonly from: number; readonly to: number }[];
}

/** Each live run's pinned record schema version, by run id, as .naive/record-schema-pins.json holds it. */
export type RecordSchemaPins = Readonly<Record<string, number>>;

/** What the door hands over before it gates and stores a write. */
export interface DoorWrite {
  readonly dir: string;
  readonly route: string;
  /** The record type of the route, such as `finance/budget`. */
  readonly type: string;
  readonly input: Readonly<Record<string, unknown>>;
  /** The write's provenance session, `run:<run id>/<task>` when a program run wrote it. */
  readonly session?: string;
}

/** A write the door cannot migrate: its run pins a version that is no longer loaded, or no migration chain reaches current. */
export class DoorMigrationRefused extends Data.TaggedError("DoorMigrationRefused")<{
  readonly run: string;
  readonly type: string;
  readonly pinned: number;
  readonly current: number;
  readonly message: string;
}> {}

const migrations: RecordMigration[] = [];

/** Registers a pure v -> v + 1 record migration the door may apply. Registering the same type and from again replaces it. */
export function registerRecordSchemaMigration(migration: RecordMigration): void {
  const at = migrations.findIndex((m) => m.type === migration.type && m.from === migration.from);
  if (at >= 0) migrations[at] = migration;
  else migrations.push(migration);
}

/** The registered record migrations. Pure read. */
export function registeredRecordSchemaMigrations(): readonly RecordMigration[] {
  return [...migrations];
}

/** The run id a provenance session names, `run:<run id>/<task>`, or null when the write is not a run's. Pure. */
export function runOfSession(session: string | undefined): string | null {
  void session;
  return null;
}

/**
 * The run start (runProgram in engine/program/run.ts) pins the run to the venture's current record schema version
 * (version-pin.ts, startPinnedRun) and records the pin in .naive/record-schema-pins.json. A run already pinned keeps
 * the version it started on, so a resume after a publish stays on its old version. Answers the pinned version.
 */
export const pinRunSchemaVersion = Effect.fn("door-migration.pinRunSchemaVersion")(function* (
  dir: string,
  runId: string,
): Effect.fn.Return<number, IoError | ParseError, "naive/VentureFs"> {
  void dir; void runId;
  return yield* Effect.die("not built: pinRunSchemaVersion (build spec b1-wire-door-migration)");
});

/**
 * The run end (runProgram, once the workflow finishes) drops the run's pin, so a version no live run pins can retire.
 * A run with no pin is left alone.
 */
export const unpinRunSchemaVersion = Effect.fn("door-migration.unpinRunSchemaVersion")(function* (
  dir: string,
  runId: string,
): Effect.fn.Return<void, IoError | ParseError, "naive/VentureFs"> {
  void dir; void runId;
  return yield* Effect.die("not built: unpinRunSchemaVersion (build spec b1-wire-door-migration)");
});

/**
 * The door (writeRecordEffect in router/router.ts) migrates a write from a run pinned to an older record schema
 * version to the current version before gating and storing, with version-pin.ts writeThroughDoor's rule: the pinned
 * version must still be loaded, the chain of registered migrations runs, and the result decodes under the current
 * schema. A write that is not a run's, or whose run pins the current version, comes back unchanged. `basedOn`
 * (the provenance's `derived_from`) is never touched.
 */
export const migrateDoorWrite = Effect.fn("door-migration.migrateDoorWrite")(function* (
  write: DoorWrite,
): Effect.fn.Return<
  { readonly input: Readonly<Record<string, unknown>>; readonly migratedFrom?: number },
  DoorMigrationRefused | IoError | ParseError,
  "naive/VentureFs"
> {
  void write;
  return yield* Effect.die("not built: migrateDoorWrite (build spec b1-wire-door-migration)");
});

/**
 * Retires (unloads) an old record schema version once no live run pins it (version-pin.ts, retireVersion): fails with
 * VersionInUse naming the live runs while any live run pins it, and always refuses to retire the current version.
 */
export const retireRecordSchemaVersion = Effect.fn("door-migration.retireRecordSchemaVersion")(function* (
  dir: string,
  version: number,
): Effect.fn.Return<readonly number[], VersionInUse | IoError | ParseError, "naive/VentureFs"> {
  void dir; void version; void VersionInUse;
  return yield* Effect.die("not built: retireRecordSchemaVersion (build spec b1-wire-door-migration)");
});
