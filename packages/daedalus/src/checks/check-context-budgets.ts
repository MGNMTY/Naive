// Size budgets for the files every agent reads (EE-416, D11 "Context budget"): AGENTS.md 12 KB (a map; facts move to the
// READMEs), a master design view's README 32 KB (split an oversized view by section), a skill 8 KB. Today's oversized
// files are listed in context-budgets.json with their sizes in bytes; a listed file may only get smaller, and a file not
// listed must fit its budget. The list only shrinks (EE-409, registered in packages/daedalus/scripts/preflight-baselines.ts).
//
//   node packages/daedalus/src/checks/check-context-budgets.ts [--json] [--fix]
//
// --fix lowers each listed size to the file's size now and drops a file that fits or is gone; it never adds one.
// What it does not prove: that a file within budget says only what it must. A person reads that.
import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../../effect-core/src/errors.ts";
import { VentureFs } from "../../../effect-core/src/fs.ts";
import { readKeyedNumbers, writeKeyedNumbers } from "../baseline-shards.ts";
import { runMain } from "../../../effect-core/src/run.ts";

const root = process.env.EE_ROOT?.replace(/\/?$/, "/") ?? new URL("../../../..", import.meta.url).pathname;
/** The shrink-only list of oversized files, one shard per file under this directory (baseline-shards.ts). */
export const LIST = "packages/daedalus/src/checks/context-budgets";

/** One budget: the files it covers and the most bytes each may hold. */
export interface Budget { readonly name: string; readonly covers: (path: string) => boolean; readonly bytes: number }

/** Folders of docs/master/daedalus/ that hold records, models or verification logs, not a view. */
const NOT_VIEWS = new Set(["builds", "models", "whole-system-verification"]);
const DAEDALUS_VIEW_README = /^docs\/master\/daedalus\/([^/]+)\/README\.md$/;
const isViewReadme = (p: string): boolean => {
  if (/^docs\/master\/[A-D]\d+(?:-\d+)?-[^/]+\/[^/]+\.md$/.test(p)) return true;
  const m = DAEDALUS_VIEW_README.exec(p);
  return m !== null && !NOT_VIEWS.has(m[1]!);
};

/** The three budgets (EE-416). */
export const BUDGETS: readonly Budget[] = [
  { name: "AGENTS.md", covers: (p) => p === "AGENTS.md", bytes: 12 * 1024 },
  { name: "a view README", covers: isViewReadme, bytes: 32 * 1024 },
  { name: "a skill", covers: (p) => /(^|\/)SKILL\.md$/.test(p) && !p.startsWith("tools/") && !p.includes("node_modules/"), bytes: 8 * 1024 },
];

/** The listed oversized files and their sizes in bytes. */
export interface Listed { readonly says?: string; readonly over: Readonly<Record<string, number>> }

/** The budget a file falls under, in bytes, or null when none covers it. Pure. */
export function budgetOf(path: string): number | null {
  return BUDGETS.find((b) => b.covers(path))?.bytes ?? null;
}

/** What breaks the budgets: a file over budget and not listed, a listed file that grew, or one that fits or is gone. Pure. */
export function compareBudgets(sizes: ReadonlyMap<string, number>, listed: Listed): string[] {
  const out: string[] = [];
  for (const [path, size] of sizes) {
    const budget = budgetOf(path);
    if (budget === null || size <= budget) continue;
    const was = listed.over[path];
    if (was === undefined) out.push(`${path}: ${size} bytes, over its budget of ${budget}; cut it or split it by section (a new file must fit)`);
    else if (size > was) out.push(`${path}: grew to ${size} bytes from its listed ${was}; a listed file may only get smaller`);
  }
  for (const path of Object.keys(listed.over)) {
    const size = sizes.get(path), budget = budgetOf(path);
    if (size === undefined) out.push(`${path}: listed but gone; drop it from the list (--fix does it)`);
    else if (budget === null || size <= budget) out.push(`${path}: listed but within its budget now; drop it from the list (--fix does it)`);
  }
  return out;
}

/** The list --fix writes: each listed file at its size now, without files that fit or are gone. Never adds one. Pure. */
export function lowerBudgets(sizes: ReadonlyMap<string, number>, listed: Listed): Listed {
  const over: Record<string, number> = {};
  for (const [path, was] of Object.entries(listed.over)) {
    const size = sizes.get(path), budget = budgetOf(path);
    if (size !== undefined && budget !== null && size > budget) over[path] = Math.min(size, was);
  }
  return { ...listed, over };
}

const cannot = (what: string) => (e: unknown) => new CannotRun({ message: `${what}: ${String(e)}` });

/** Every file a budget covers in this repository, with its size in bytes. */
export const readSizes = Effect.fn("context-budgets.sizes")(function* () {
  const fs = yield* VentureFs;
  const sizes = new Map<string, number>();
  const size = (path: string) => fs.readBytes(join(root, path)).pipe(Effect.map((b) => b.length), Effect.mapError(cannot(path)));
  sizes.set("AGENTS.md", yield* size("AGENTS.md"));
  for (const e of yield* fs.listEntries(join(root, "docs/master")).pipe(Effect.mapError(cannot("docs/master")))) {
    if (!e.isDirectory) continue;
    for (const f of yield* fs.listEntries(join(root, "docs/master", e.name)).pipe(Effect.mapError(cannot(`docs/master/${e.name}`)))) {
      const path = `docs/master/${e.name}/${f.name}`;
      if (!f.isDirectory && budgetOf(path) !== null) sizes.set(path, yield* size(path));
    }
  }
  if (yield* fs.exists(join(root, "docs/master/daedalus"))) {
    for (const e of yield* fs.listEntries(join(root, "docs/master/daedalus")).pipe(Effect.mapError(cannot("docs/master/daedalus")))) {
      const path = `docs/master/daedalus/${e.name}/README.md`;
      if (e.isDirectory && budgetOf(path) !== null && (yield* fs.exists(join(root, path)))) sizes.set(path, yield* size(path));
    }
  }
  for (const dir of [".claude/skills", "packages"]) {
    for (const f of yield* fs.listTree(join(root, dir)).pipe(Effect.mapError(cannot(dir)))) {
      const path = `${dir}/${f}`;
      if (f.endsWith("SKILL.md") && budgetOf(path) !== null) sizes.set(path, yield* size(path));
    }
  }
  return sizes;
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const json = process.argv.includes("--json"), fix = process.argv.includes("--fix");
  await runMain(Effect.gen(function* () {
    const sizes = yield* readSizes();
    const listed: Listed = { over: yield* readKeyedNumbers(root, LIST, "bytes", "path") };
    if (fix) {
      yield* writeKeyedNumbers(root, LIST, "bytes", "path", lowerBudgets(sizes, listed).over);
      console.log(`context budgets: --fix lowered ${LIST}; it never adds a file`);
      return;
    }
    const errors = compareBudgets(sizes, listed);
    if (json) console.log(JSON.stringify({ files: sizes.size, listed: Object.keys(listed.over).length, errors }, null, 2));
    else {
      console.log(`context budgets: ${sizes.size} files under a budget, ${Object.keys(listed.over).length} listed over it in ${LIST}${errors.length ? "" : "; pass"}`);
      for (const e of errors) console.log(`  ${e}`);
    }
    if (errors.length) process.exitCode = 1;
  }));
}
