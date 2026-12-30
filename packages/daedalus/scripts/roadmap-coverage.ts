// The master roadmap's coverage (D12 "The master roadmap" point 5, EE-418): every view on main is in exactly one
// roadmap item, and every build record is listed by one item. Today's misses are a shrink-only baseline (EE-409),
// roadmap-coverage.json, registered in BASELINES; --fix lowers it and never raises it. Tracing not-built ledger lines
// to items is not built.
//
//   node packages/daedalus/scripts/roadmap-coverage.ts [--fix]
import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { readJson, Files, writeJson } from "../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import { buildRecords } from "../src/builds.ts";
import { viewId } from "../src/placement.ts";
import { fsReader, readRoadmap, type Item } from "./roadmap-state.ts";
import { listAt } from "../src/where.ts";

export const BASELINE = listAt("packages/daedalus/scripts/roadmap-coverage.json");
const MASTER = "docs/master";

/** What the plan misses: views in no item, views in more than one item (with the items, sorted), build records no item lists. Lists sorted. */
export interface Coverage {
  readonly unplanned: readonly string[];
  readonly shared: Readonly<Record<string, readonly string[]>>;
  readonly unlisted: readonly string[];
}

export const EMPTY: Coverage = { unplanned: [], shared: {}, unlisted: [] };

const sorted = (xs: Iterable<string>): string[] => [...xs].sort();

/** The misses, given every view id on main, the items and every build record id on main. A view only an item's designs names is not covered by it. Pure. */
export function coverage(views: readonly string[], items: readonly Item[], builds: readonly string[]): Coverage {
  const holders = new Map<string, Set<string>>();
  const listedBuilds = new Set<string>();
  for (const item of items) {
    for (const v of item.views ?? []) {
      if (!holders.has(v)) holders.set(v, new Set());
      holders.get(v)!.add(item.id);
    }
    for (const b of item.builds ?? []) listedBuilds.add(b);
  }
  const unplanned = sorted(new Set(views.filter((v) => !holders.has(v))));
  const shared: Record<string, readonly string[]> = {};
  for (const v of sorted(holders.keys())) {
    const ids = holders.get(v)!;
    if (ids.size >= 2) shared[v] = sorted(ids);
  }
  const unlisted = sorted(new Set(builds.filter((b) => !listedBuilds.has(b))));
  return { unplanned, shared, unlisted };
}

/** One message per miss that now has and the baseline lacks: a new unplanned view, a view newly shared or shared by a new item, a new unlisted build. Pure. */
export function grown(baseline: Coverage, now: Coverage): string[] {
  const out: string[] = [];
  const baseUnplanned = new Set(baseline.unplanned);
  for (const v of now.unplanned) if (!baseUnplanned.has(v)) out.push("view " + v + " is in no roadmap item, and the baseline does not list it");
  for (const [v, ids] of Object.entries(now.shared)) {
    const base = baseline.shared[v];
    if (base === undefined) { out.push("view " + v + " is in more than one roadmap item (" + ids.join(", ") + "), and the baseline does not list it"); continue; }
    const known = new Set(base);
    const added = ids.filter((i) => !known.has(i));
    if (added.length) out.push("view " + v + " is now also in roadmap item " + added.join(", ") + ", which the baseline does not list");
  }
  const baseUnlisted = new Set(baseline.unlisted);
  for (const b of now.unlisted) if (!baseUnlisted.has(b)) out.push("build record " + b + " is listed by no roadmap item, and the baseline does not list it");
  return out;
}

/** The baseline lowered to the misses now still has; it never adds one. Pure. */
export function lowered(baseline: Coverage, now: Coverage): Coverage {
  const nowUnplanned = new Set(now.unplanned);
  const nowUnlisted = new Set(now.unlisted);
  const shared: Record<string, readonly string[]> = {};
  for (const [v, ids] of Object.entries(baseline.shared)) {
    const still = now.shared[v];
    if (still === undefined) continue;
    const keep = ids.filter((i) => still.includes(i));
    if (keep.length >= 2) shared[v] = keep;
  }
  return {
    ...baseline,
    unplanned: baseline.unplanned.filter((v) => nowUnplanned.has(v)),
    shared,
    unlisted: baseline.unlisted.filter((b) => nowUnlisted.has(b)),
  };
}

/** The coverage of the tree under root: the views under docs/master by their ids, the items, the build records. */
export const readCoverage = Effect.fn("roadmap-coverage.read")(function* (root: string) {
  const fs = yield* Files;
  const folders = (yield* fs.listEntries(join(root, MASTER)).pipe(Effect.mapError((e) => new CannotRun({ message: MASTER + ": " + describe(e) })))).filter((e) => e.isDirectory).map((e) => e.name);
  const views = folders.map(viewId).filter((v): v is string => v !== null);
  const roadmap = yield* readRoadmap(fsReader(root));
  const items = roadmap?.items ?? [];
  const builds = (yield* buildRecords(root)).map((b) => b.id);
  return coverage(views, items, builds);
});

const same = (a: Coverage, b: Coverage): boolean => JSON.stringify([a.unplanned, sorted(Object.keys(a.shared)).map((k) => [k, a.shared[k]]), a.unlisted]) === JSON.stringify([b.unplanned, sorted(Object.keys(b.shared)).map((k) => [k, b.shared[k]]), b.unlisted]);

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const root = process.cwd();
  await runMain(Effect.gen(function* () {
    const now = yield* readCoverage(root);
    const raw = (yield* readJson(join(root, BASELINE)).pipe(Effect.mapError((e) => new CannotRun({ message: BASELINE + ": " + describe(e) })))) as Coverage & { says?: string };
    const baseline: Coverage = { unplanned: raw.unplanned ?? [], shared: raw.shared ?? {}, unlisted: raw.unlisted ?? [] };
    if (args.includes("--fix")) {
      yield* writeJson(join(root, BASELINE), { ...raw, ...lowered(baseline, now) }).pipe(Effect.mapError((e) => new CannotRun({ message: BASELINE + ": " + describe(e) })));
      console.log("roadmap coverage: --fix lowered " + BASELINE + " to the misses still present; it never adds one");
      return;
    }
    const grew = grown(baseline, now);
    const stale = !same(lowered(baseline, now), baseline);
    if (handOver([...grew, ...(stale ? [BASELINE + " lists misses that are gone; lower it with --fix (it only shrinks)"] : [])])) return;
    if (grew.length === 0 && !stale) {
      console.log("roadmap coverage: " + now.unplanned.length + " view(s) in no item, " + Object.keys(now.shared).length + " in more than one, " + now.unlisted.length + " build record(s) no item lists; all listed in " + BASELINE);
      return;
    }
    for (const m of grew) console.log("FAIL  roadmap coverage: " + m);
    if (stale) console.log("FAIL  roadmap coverage: " + BASELINE + " lists misses that are gone; lower it with --fix (it only shrinks)");
    process.exitCode = 1;
  }));
}
