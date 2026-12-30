// Command-line entrypoint for Daedalus release migrations (EE-371, daedalus-release-migrations).
//
//   node packages/daedalus/src/migrations/cli.ts [--root <dir>] [--from <ver>] [--to <ver>] [--check | --dry-run | --apply] [--json]
//
// Default mode is --dry-run (read-only). --check exits 1 when any migration has pending changes.
import { Effect } from "effect";
import { resolve } from "node:path";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { MIGRATIONS, runMigrations } from "./registry.ts";
import type { MigrationMode, MigrationPlan } from "./schema.ts";

const DEFAULT_TARGET = MIGRATIONS[MIGRATIONS.length - 1]?.to ?? "0.3.0";

const parseArgs = (argv: readonly string[]) => {
  const flagValue = (name: string): string | undefined => {
    const idx = argv.indexOf(name);
    return idx >= 0 ? argv[idx + 1] : undefined;
  };
  const has = (name: string): boolean => argv.includes(name);
  const modeFlags: MigrationMode[] = [];
  if (has("--check")) modeFlags.push("check");
  if (has("--dry-run")) modeFlags.push("dry-run");
  if (has("--apply")) modeFlags.push("apply");
  return {
    root: resolve(flagValue("--root") ?? "."),
    from: flagValue("--from"),
    to: flagValue("--to") ?? DEFAULT_TARGET,
    modeFlags,
    json: has("--json"),
  };
};

const formatPlanText = (plan: MigrationPlan): string => {
  const lines: string[] = [
    `daedalus migrations (${plan.mode}): ${plan.currentVersion ?? "unpinned"} -> ${plan.targetVersion}`,
  ];
  if (plan.steps.length === 0) {
    lines.push("  no migrations required for this version range");
    return lines.join("\n");
  }
  for (const s of plan.steps) {
    lines.push(`  [${s.status}] ${s.id}: ${s.title} (${s.changes.length} file(s))`);
    for (const c of s.changes) {
      lines.push(`    - ${c.kind} ${c.path}: ${c.summary}`);
    }
  }
  return lines.join("\n");
};

const main = Effect.gen(function* () {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.modeFlags.length > 1) {
    return yield* new CannotRun({
      message: `pass at most one of --check, --dry-run, --apply (got ${parsed.modeFlags.join(", ")})`,
    });
  }
  const mode: MigrationMode = parsed.modeFlags[0] ?? "dry-run";
  const plan = yield* runMigrations({
    root: parsed.root,
    mode,
    targetVersion: parsed.to,
    ...(parsed.from !== undefined ? { fromVersion: parsed.from } : {}),
  });

  if (parsed.json) {
    console.log(JSON.stringify(plan, null, 2));
  } else {
    console.log(formatPlanText(plan));
  }

  if (mode === "check" && plan.steps.some((s) => s.status === "needed")) {
    process.exitCode = 1;
  }
});

if (import.meta.url === startedAs()) await runMain(main);
