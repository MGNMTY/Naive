// Versioned migration registry and execution engine (EE-371, daedalus-release-migrations).
// Imports only Effect and packages/effect-core; zero packages/naive imports (EE-479).
import { Effect, Schema } from "effect";
import { join } from "node:path";
import { CannotRun } from "../../../effect-core/src/errors.ts";
import { VentureFs } from "../../../effect-core/src/fs.ts";
import { MANIFEST_PIN, PIN, resolvePinFromObjects } from "../testing/release.ts";
import { migrationV02ToV03 } from "./codemods/v0_2_to_v0_3.ts";
import {
  Semver,
  type MigrationDefinition,
  type MigrationMode,
  type MigrationPlan,
  type MigrationStepResult,
} from "./schema.ts";

/** Built-in ordered registry of Daedalus release migrations. */
export const MIGRATIONS: readonly MigrationDefinition[] = [migrationV02ToV03];

const parseSemver = (v: string): readonly [number, number, number] | null => {
  const parts = v.split(".").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isInteger(n) || n < 0)) return null;
  return [parts[0]!, parts[1]!, parts[2]!];
};

/** Compares two major.minor.patch semver strings. Returns -1, 0, or 1. Pure. */
export function compareSemver(a: string, b: string): -1 | 0 | 1 {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (pa === null || pb === null) return 0;
  for (let i = 0; i < 3; i++) {
    if (pa[i]! !== pb[i]!) return pa[i]! < pb[i]! ? -1 : 1;
  }
  return 0;
}

/**
 * Selects migrations along the upgrade path from `fromVersion` (or "0.0.0" when unpinned) up to `targetVersion`,
 * ordered by ascending `from` then `to` semver. Pure.
 */
export function selectMigrations(
  fromVersion: string | null,
  targetVersion: string,
  registry: readonly MigrationDefinition[] = MIGRATIONS,
): readonly MigrationDefinition[] {
  const floor = fromVersion ?? "0.0.0";
  if (compareSemver(floor, targetVersion) >= 0) return [];
  return [...registry]
    .filter((m) => compareSemver(m.to, floor) > 0 && compareSemver(m.to, targetVersion) <= 0)
    .sort((a, b) => compareSemver(a.from, b.from) || compareSemver(a.to, b.to));
}

const readOptionalJson = Effect.fnUntraced(function* (
  path: string,
): Effect.fn.Return<unknown, CannotRun, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  if (!(yield* fs.exists(path))) return null;
  const text = yield* fs.readText(path).pipe(
    Effect.mapError((e) => new CannotRun({ message: `cannot read ${path}: ${e.message}` })),
  );
  return yield* Effect.try({
    try: (): unknown => JSON.parse(text),
    catch: () => new CannotRun({ message: `${path} is not valid JSON` }),
  });
});

export interface RunMigrationsInput {
  readonly root: string;
  readonly mode: MigrationMode;
  readonly targetVersion: string;
  readonly fromVersion?: string | null;
  readonly migrations?: readonly MigrationDefinition[];
}

/**
 * Runs all applicable Daedalus release migrations for a repository root in check, dry-run, or apply mode.
 * Validates semver bounds and never writes in check or dry-run mode.
 */
export const runMigrations = Effect.fn("daedalus.migrations.run")(function* (
  input: RunMigrationsInput,
): Effect.fn.Return<MigrationPlan, CannotRun, "naive/VentureFs"> {
  const targetVersion = yield* Schema.decodeUnknownEffect(Semver)(input.targetVersion).pipe(
    Effect.mapError(() => new CannotRun({ message: `invalid target version: ${input.targetVersion}` })),
  );

  let currentVersion: string | null;
  if (input.fromVersion !== undefined) {
    if (input.fromVersion !== null) {
      yield* Schema.decodeUnknownEffect(Semver)(input.fromVersion).pipe(
        Effect.mapError(() => new CannotRun({ message: `invalid --from version: ${input.fromVersion}` })),
      );
    }
    currentVersion = input.fromVersion;
  } else {
    const manifestObj = yield* readOptionalJson(join(input.root, MANIFEST_PIN));
    const legacyObj = yield* readOptionalJson(join(input.root, PIN));
    currentVersion = resolvePinFromObjects(manifestObj, legacyObj).version;
  }

  const selected = selectMigrations(currentVersion, targetVersion, input.migrations ?? MIGRATIONS);
  const steps: MigrationStepResult[] = [];
  const changedSet = new Set<string>();

  for (const m of selected) {
    const res = yield* m.run(input.root, input.mode);
    steps.push(res);
    for (const c of res.changes) changedSet.add(c.path);
  }

  return {
    mode: input.mode,
    currentVersion,
    targetVersion,
    steps,
    changedFiles: [...changedSet].sort(),
  };
});
