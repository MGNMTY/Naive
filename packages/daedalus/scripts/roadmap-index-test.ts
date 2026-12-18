// Frozen acceptance tests for the master roadmap index (D12 "The master roadmap" point 7, EE-418).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { INDEX, roadmapIndex } from "./roadmap-index.ts";
import { Plan, derive, fsReader, readRoadmap, type Facts, type Item, type Roadmap } from "./roadmap-state.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";
import { NodeFs } from "../../../packages/naive/src/core/effect/fs.ts";
import { Effect, Schema } from "effect";

const root = new URL("../../..", import.meta.url).pathname;
const item = (id: string, product: string, o: Partial<Item> = {}): Item => ({ id, product, phase: 0, title: `title ${id}`, after: [], builds: [id], agreed_by: "EE-1", ...o });
const plan: Roadmap["plan"] = {
  says: "", agreed_by: "EE-1",
  products: [{ id: "daedalus", title: "Daedalus" }, { id: "naive", title: "Naive" }],
  phases: [
    { product: "naive", phase: 0, title: "naive zero" },
    { product: "daedalus", phase: 0, title: "kit zero", exit: [{ capability: "the kit gates pull requests", level: 7, evidence: "a consumer pins a release" }] },
  ],
  owed_reads: [{ decision: "EE-418", what: "the master roadmap design" }, { decision: "EE-400", what: "read long ago", answered_by: "EE-401" }],
};
const facts: Facts = { views: new Map(), decisions: new Map(), builds: new Set(["k1"]) };

test("the plan's owed reads decode, with an optional answer", () => {
  const p = Schema.decodeUnknownSync(Plan)({ ...plan });
  assert.deepEqual(p.owed_reads?.map((o) => o.decision), ["EE-418", "EE-400"]);
});

test("the index lists products in plan order, each phase with its read and exit rows, and the items in derived order", () => {
  const r: Roadmap = { plan, items: [item("k1", "daedalus"), item("k2", "daedalus", { after: ["k1"] }), item("n1", "naive")] };
  const text = roadmapIndex(r, derive(r, facts));
  assert.ok(text.startsWith("# "), "a title first");
  assert.ok(text.includes("Do not edit"), "says it is generated");
  const at = (s: string) => { const i = text.indexOf(s); assert.ok(i >= 0, `${s} in index`); return i; };
  assert.ok(at("## Daedalus") < at("## Naive"), "products in plan order");
  assert.ok(at("kit zero") < at("## Naive"));
  at("the kit gates pull requests");
  at("level 7");
  assert.ok(at("`k1`") < at("`k2`"), "items in derived order");
  assert.ok(text.includes("`n1`"));
});

test("the index lists what waits on a person: unanswered owed reads and items, never answered ones", () => {
  const r: Roadmap = { plan, items: [item("w", "naive", { accepts: { person: "Torian", output: "his read of w" } }), item("x", "naive", { accepts: { person: "Torian", output: "read x", answered_by: "EE-9" } })] };
  const text = roadmapIndex(r, derive(r, facts));
  const waits = text.slice(text.indexOf("## Waits on a person"));
  assert.ok(text.includes("## Waits on a person"));
  assert.ok(waits.includes("EE-418") && waits.includes("the master roadmap design"));
  assert.ok(!waits.includes("EE-400"));
  assert.ok(waits.includes("his read of w"));
  assert.ok(!waits.includes("read x"));
});

test("on this repository the index is committed as generated and the master design's README links it", async () => {
  const r = await runPromise(readRoadmap(fsReader(root)).pipe(Effect.provide(NodeFs)));
  assert.ok(r);
  assert.ok((r.plan.owed_reads ?? []).some((o) => o.decision === "EE-418"));
  const committed = await readFile(`${root}/${INDEX}`, "utf8");
  assert.ok(committed.includes("## Waits on a person") && committed.includes("EE-418"));
  const master = await readFile(`${root}/docs/master/README.md`, "utf8");
  assert.ok(master.includes("](roadmap/README.md)") || master.includes("](./roadmap/README.md)"), "docs/master/README.md links the index");
  const tests = await readFile(`${root}/test.ts`, "utf8");
  assert.ok(tests.includes("roadmap-index.ts"), "test.ts runs the index's --check");
});
