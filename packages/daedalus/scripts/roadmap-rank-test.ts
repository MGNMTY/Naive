// Frozen acceptance tests for the derived order inside a phase (D12 "The master roadmap" point 4, EE-418).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { orderItems, rankItems, readItemRank } from "./roadmap-rank.ts";
import { derive, fsReader, planChart, readRoadmap, report, type Facts, type Item, type Roadmap } from "./roadmap-state.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";
import { NodeFs } from "../../../packages/naive/src/core/effect/fs.ts";

const root = new URL("../../..", import.meta.url).pathname;
const item = (id: string, o: Partial<Item> = {}): Item => ({ id, product: "naive", phase: 0, title: id, after: [], builds: [id], agreed_by: "EE-1", ...o });
const plan = { says: "", products: [{ id: "naive", title: "Naive" }], phases: [{ product: "naive", phase: 0, title: "zero" }], agreed_by: "EE-1" };
const facts: Facts = { views: new Map(), decisions: new Map(), builds: new Set() };

test("an item's rank is the highest rank among its views and designs, and 0 when none has one", () => {
  const items = [item("a", { views: ["V1", "V2"] }), item("b", { designs: ["V3"] }), item("c", { views: ["V9"] }), item("d")];
  const r = rankItems(items, new Map([["V1", 2], ["V2", 5], ["V3", 3]]));
  assert.deepEqual([...r.entries()].sort(), [["a", 5], ["b", 3], ["c", 0], ["d", 0]]);
});

test("items order by rank, ties by id, and an item never comes before one it names in after", () => {
  const rank = new Map([["a", 1], ["b", 9], ["c", 9], ["d", 4]]);
  assert.deepEqual(orderItems([item("a"), item("c"), item("b"), item("d")], rank).map((i) => i.id), ["b", "c", "d", "a"]);
  const after = [item("a"), item("b", { after: ["a"] }), item("d")];
  assert.deepEqual(orderItems(after, rank).map((i) => i.id), ["d", "a", "b"]);
});

test("derive, the report and the plan chart list a phase's items in derived order", () => {
  const r: Roadmap = { plan, items: [item("a"), item("b"), item("c")] };
  const rank = new Map([["a", 0], ["b", 2], ["c", 7]]);
  assert.deepEqual(derive(r, facts, rank)[0]!.items.map((i) => i.id), ["c", "b", "a"]);
  const lines = report(derive(r, facts, rank)).filter((l) => /^ {2}[abc]:/.test(l)).map((l) => l.trim()[0]);
  assert.deepEqual(lines, ["c", "b", "a"]);
  const chart = planChart(r, rank).split("\n").filter((l) => /^ {4}[abc]\[/.test(l)).map((l) => l.trim()[0]);
  assert.deepEqual(chart, ["c", "b", "a"]);
});

test("on this repository the ranks come from the uses edges and the plan chart shows each phase in the derived order", async () => {
  const rank = await runPromise(readItemRank(root).pipe(Effect.provide(NodeFs)));
  assert.ok([...rank.values()].some((n) => n > 0), "some item finishes a view other views use");
  const r = await runPromise(readRoadmap(fsReader(root)).pipe(Effect.provide(NodeFs)));
  assert.ok(r);
  // The chart is rendered on demand (it is not committed), so read the phases straight off planChart's output.
  const shown: string[][] = [];
  for (const line of planChart(r, rank).split("\n")) {
    if (/^ {2}subgraph /.test(line)) shown.push([]);
    else if (/^ {4}[a-z0-9_]+\[/.test(line)) shown[shown.length - 1]!.push(line.trim().split("[")[0]!);
  }
  const phases = r.plan.phases.map((p) => r.items.filter((i) => (i.product ?? "naive") === (p.product ?? "naive") && i.phase === p.phase));
  const want = phases.filter((items) => items.length > 0).map((items) => orderItems(items, rank).map((i) => i.id.replace(/-/g, "_")));
  assert.deepEqual(shown.filter((ids) => ids.length > 0), want);
});
