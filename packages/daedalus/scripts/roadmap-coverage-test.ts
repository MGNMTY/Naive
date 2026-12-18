// Frozen acceptance tests for the master roadmap's coverage (D12 "The master roadmap" point 5, EE-418, EE-409).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { BASELINE, EMPTY, coverage, grown, lowered, readCoverage, type Coverage } from "./roadmap-coverage.ts";
import { BASELINES } from "./preflight-baselines.ts";
import type { Item } from "./roadmap-state.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";
import { NodeFs } from "../../../packages/naive/src/core/effect/fs.ts";
import { Effect } from "effect";

const root = new URL("../../..", import.meta.url).pathname;
const item = (id: string, views: readonly string[], builds: readonly string[] = [], designs: readonly string[] = []): Item =>
  ({ id, product: "naive", phase: 0, title: id, after: [], views, designs, builds, agreed_by: "EE-1" });

test("coverage lists views in no item, views in two items with both items, and build records no item lists", () => {
  const items = [item("b", ["V2", "V3"], ["b1"]), item("a", ["V2"], ["a1"], ["V4"])];
  const c = coverage(["V1", "V2", "V3", "V4"], items, ["a1", "b1", "c1", "d1"]);
  assert.deepEqual(c, { unplanned: ["V1", "V4"], shared: { V2: ["a", "b"] }, unlisted: ["c1", "d1"] });
  assert.deepEqual(coverage(["V1"], [item("a", ["V1"], ["x"])], ["x"]), EMPTY);
});

test("grown names every miss the baseline lacks, and nothing when the misses only shrank", () => {
  const base: Coverage = { unplanned: ["V1"], shared: { V2: ["a", "b"] }, unlisted: ["c1"] };
  assert.deepEqual(grown(base, { unplanned: [], shared: {}, unlisted: [] }), []);
  assert.deepEqual(grown(base, base), []);
  const now: Coverage = { unplanned: ["V1", "V5"], shared: { V2: ["a", "b", "c"], V6: ["d", "e"] }, unlisted: ["c1", "z1"] };
  const out = grown(base, now);
  assert.equal(out.length, 4, out.join("\n"));
  for (const word of ["V5", "V2", "V6", "z1"]) assert.ok(out.some((m) => m.includes(word)), `${word} in ${out.join("; ")}`);
  assert.ok(out.some((m) => m.includes("V2") && m.includes("c")));
});

test("lowered keeps only the misses that remain and never adds one", () => {
  const base: Coverage = { unplanned: ["V1", "V2"], shared: { V3: ["a", "b", "c"] }, unlisted: ["c1", "d1"] };
  const now: Coverage = { unplanned: ["V2", "V9"], shared: { V3: ["a", "b"], V8: ["x", "y"] }, unlisted: ["d1", "e1"] };
  assert.deepEqual(lowered(base, now), { unplanned: ["V2"], shared: { V3: ["a", "b"] }, unlisted: ["d1"] });
  assert.deepEqual(lowered(base, EMPTY), EMPTY);
});

test("on this repository the baseline is registered, holds exactly today's misses, and the views of every item are planned", async () => {
  const entry = BASELINES.find((b) => b.file === BASELINE);
  assert.ok(entry, `${BASELINE} is registered in BASELINES`);
  assert.equal(entry.check, "packages/daedalus/scripts/roadmap-coverage.ts");
  const baseline = JSON.parse(await readFile(`${root}/${BASELINE}`, "utf8")) as Coverage;
  const now = await runPromise(readCoverage(root).pipe(Effect.provide(NodeFs)));
  assert.deepEqual(grown(baseline, now), []);
  assert.deepEqual(lowered(baseline, now), baseline, "the baseline is tight: run the check with --fix after fixing a miss");
  assert.ok(!now.unplanned.includes("D12"), "the roadmap state view is in an item");
  assert.ok(!now.unlisted.includes("master-roadmap-plan"), "a listed build record is not unlisted");
  const tests = await readFile(`${root}/test.ts`, "utf8");
  assert.ok(tests.includes("packages/daedalus/scripts/roadmap-coverage.ts"), "test.ts runs the coverage check");
});
