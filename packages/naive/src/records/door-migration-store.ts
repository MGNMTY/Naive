// Durable B1 R5 record schema versions, live run pins and door write migration (build spec b1-wire-door-migration).
// Layer A store module shared by router/router.ts (writeRecordEffect) and engine/program/door-migration.ts:
//
//   - <venture>/.naive/record-schema-versions.json: published record schema versions. Missing means version 1.
//   - <venture>/.naive/record-schema-pins.json: each live run's pinned record schema version by run id.

import { join } from "node:path";
import { Data, Effect } from "effect";
import { ParseError, type IoError } from "../core/effect/errors.ts";
import { readJson } from "../core/effect/fs.ts";
import {
  resolveMigrationChain,
  validateAgainstSchema,
  type JsonSchemaObject,
  type RecordMigration,
} from "./schema-version.ts";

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

const DEFAULT_VERSIONS: RecordSchemaVersions = {
  current: 1,
  loaded: [1],
  schemas: {},
  migrations: [],
};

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
  if (!session || !session.startsWith("run:")) return null;
  const rest = session.slice("run:".length);
  const slash = rest.indexOf("/");
  const id = slash >= 0 ? rest.slice(0, slash) : rest;
  return id.length > 0 ? id : null;
}

/** Reads a venture's published record schema versions, defaulting to v1 loaded when the file is absent. */
const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export const readRecordSchemaVersions = Effect.fnUntraced(function* (
  dir: string,
): Effect.fn.Return<RecordSchemaVersions, IoError | ParseError, "naive/VentureFs"> {
  const path = recordSchemaVersionsFile(dir);
  const raw = yield* readJson(path).pipe(
    Effect.catchTag("NotFound", () => Effect.succeed(null)),
  );
  if (raw === null) return DEFAULT_VERSIONS;
  if (
    !isRecord(raw) ||
    typeof raw.current !== "number" ||
    !Array.isArray(raw.loaded) ||
    !raw.loaded.every((v) => typeof v === "number") ||
    !isRecord(raw.schemas) ||
    !Array.isArray(raw.migrations)
  ) {
    return yield* new ParseError({ path, cause: "invalid record-schema-versions.json shape" });
  }
  return raw as unknown as RecordSchemaVersions;
});

/** Reads a venture's live run schema pins, defaulting to empty when the file is absent. */
export const readRecordSchemaPins = Effect.fnUntraced(function* (
  dir: string,
): Effect.fn.Return<RecordSchemaPins, IoError | ParseError, "naive/VentureFs"> {
  const path = recordSchemaPinsFile(dir);
  const raw = yield* readJson(path).pipe(
    Effect.catchTag("NotFound", () => Effect.succeed(null)),
  );
  if (raw === null) return {};
  if (!isRecord(raw) || !Object.values(raw).every((v) => typeof v === "number")) {
    return yield* new ParseError({ path, cause: "invalid record-schema-pins.json shape" });
  }
  return raw as unknown as RecordSchemaPins;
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
  { readonly input: Readonly<Record<string, unknown>>; readonly migratedFrom?: number; readonly publishedSchemaValidated?: boolean },
  DoorMigrationRefused | IoError | ParseError,
  "naive/VentureFs"
> {
  const runId = runOfSession(write.session);
  if (runId === null) return { input: write.input };

  const pins = yield* readRecordSchemaPins(write.dir);
  if (!Object.hasOwn(pins, runId)) return { input: write.input };

  const versions = yield* readRecordSchemaVersions(write.dir);
  const pinned = pins[runId]!;
  const current = versions.current;

  if (!versions.loaded.includes(pinned)) {
    return yield* new DoorMigrationRefused({
      run: runId,
      type: write.type,
      pinned,
      current,
      message: `run ${runId} pins record schema v${pinned}, which is no longer loaded (loaded: ${[...versions.loaded].sort((a, b) => a - b).join(", ")})`,
    });
  }

  if (pinned === current) return { input: write.input };

  const chain = yield* resolveMigrationChain(write.type, pinned, current, registeredRecordSchemaMigrations()).pipe(
    Effect.mapError((err) => new DoorMigrationRefused({
      run: runId,
      type: write.type,
      pinned,
      current,
      message: err.message,
    })),
  );

  let migrated: Record<string, unknown> = { ...write.input };
  for (const step of chain) {
    migrated = step.migrate(migrated);
  }

  const targetSchema = versions.schemas[write.type]?.[String(current)];
  if (targetSchema) {
    const errors = validateAgainstSchema(migrated, targetSchema);
    if (errors.length > 0) {
      return yield* new DoorMigrationRefused({
        run: runId,
        type: write.type,
        pinned,
        current,
        message: `migrated write to ${write.route} failed v${current} decode: ${errors.join("; ")}`,
      });
    }
    return { input: migrated, migratedFrom: pinned, publishedSchemaValidated: true };
  }

  return { input: migrated, migratedFrom: pinned };
});
