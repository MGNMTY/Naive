// Tests for the master roadmap's products, phases per product and exit rows (D12 "The master roadmap", EE-418). The
// plan names its products; every phase and item names one; a phase is keyed by product and number; an exit row names
// a capability, a readiness level 1 to 9 and its evidence. Reading exit evidence is the exit-evidence build's.
import { test } from "node:test";
import assert from "node:assert/strict";
import { derive, mermaid, planChanges, problems, report, roadmapState, type Facts, type Item, type Roadmap } from "./roadmap-state.ts";
import { runPromise } from "../../../packages/naive/src/core/effect/run.ts";

const AGREED = "cmsg_agreed";
const root = new URL("../../..", import.meta.url).pathname;
const products = [{ id: "naive", title: "Naive" }, { id: "daedalus", title: "Daedalus" }];
const phases = [
  { product: "naive", phase: 0, title: "naive zero" },
  { product: "daedalus", phase: 0, title: "kit zero", exit: [{ capability: "the kit gates pull requests", level: 7, evidence: "a consumer pins a release" }] },
];
const plan = { says: "", products, phases, agreed_by: "EE-1" };
const item = (id: string, product: string, o: Partial<Item> = {}): Item => ({ id, product, phase: 0, title: id, after: [], agreed_by: AGREED, builds: [id], ...o });
const roadmap = (items: readonly Item[], p: Roadmap["plan"] = plan): Roadmap => ({ plan: p, items });
const facts = (builds: readonly string[] = []): Facts => ({ views: new Map(), decisions: new Map(), builds: new Set(builds) });

test("a phase is keyed by product and number: two products' phase 0 hold their own items", () => {
  const r = roadmap([item("a", "naive"), item("k", "daedalus", { after: ["a"] })]);
  assert.deepEqual(problems(r), []);
  const out = derive(r, facts(["a"]));
  assert.deepEqual(out.map((p) => [p.product, p.phase, p.items.map((i) => i.id)]), [["naive", 0, ["a"]], ["daedalus", 0, ["k"]]]);
  assert.equal(out[0]!.state, "done");
  assert.equal(out[1]!.items[0]!.product, "daedalus");
});

test("the plan's problems name an unknown product, a phase twice, an item in no phase of its product, an item with no product, and a level outside 1 to 9", () => {
  assert.ok(problems(roadmap([item("a", "monorepo")])).some((p) => p.includes("unknown product monorepo")));
  assert.ok(problems(roadmap([item("a", "daedalus", { phase: 3 })])).some((p) => p.includes("a is in unknown phase daedalus 3")));
  const { product: _, ...bare } = item("a", "naive");
  assert.ok(problems(roadmap([bare as Item])).some((p) => p.includes("a names no product")));
  assert.ok(problems(roadmap([], { ...plan, phases: [...phases, { product: "naive", phase: 0, title: "again" }] })).some((p) => p.includes("phase naive 0 twice")));
  assert.ok(problems(roadmap([], { ...plan, phases: [{ product: "lost", phase: 0, title: "x" }] })).some((p) => p.includes("phase lost 0 names unknown product lost")));
  const bad = [{ product: "naive", phase: 0, title: "z", exit: [{ capability: "c", level: 10, evidence: "e" }] }];
  assert.ok(problems(roadmap([], { ...plan, phases: bad })).some((p) => p.includes("level 10")));
});

test("a plan with no products reads as before: one product, naive, and items need not name it", () => {
  const old = { says: "", phases: [{ phase: 0, title: "zero" }], agreed_by: "EE-1" };
  const r: Roadmap = { plan: old, items: [{ id: "a", phase: 0, title: "a", after: [], agreed_by: AGREED, builds: ["a"] }] };
  assert.deepEqual(problems(r), []);
  assert.deepEqual(derive(r, facts()).map((p) => [p.product, p.phase]), [["naive", 0]]);
});

test("moving an item to another product changes its intent, and a new exit row changes the phases", () => {
  const before = roadmap([item("a", "naive")]);
  assert.ok(planChanges(before, roadmap([item("a", "daedalus")]), []).some((p) => p.includes("a changes what was agreed")));
  const more = { ...plan, phases: [phases[0]!, { ...phases[1]!, exit: [...phases[1]!.exit!, { capability: "x", level: 5, evidence: "y" }] }] };
  assert.ok(planChanges(before, roadmap([item("a", "naive")], more), []).some((p) => p.includes("changes the phases")));
});

test("the report and the chart name each phase by product", () => {
  const r = roadmap([item("a", "naive"), item("k", "daedalus")]);
  const text = report(derive(r, facts())).join("\n");
  assert.match(text, /Phase naive 0\. naive zero/);
  assert.match(text, /Phase daedalus 0\. kit zero/);
  assert.match(text, /exit: the kit gates pull requests, level 7 \(a consumer pins a release\)/);
  const chart = mermaid(r).join("\n");
  assert.match(chart, /subgraph naive_0\["naive 0\. naive zero"\]/);
  assert.match(chart, /subgraph daedalus_0\["daedalus 0\. kit zero"\]/);
});

test("today's plan names its products, and every item and phase one of them", async () => {
  const r = await runPromise(roadmapState(root, "HEAD"));
  assert.deepEqual(r.roadmap.plan.products?.map((p) => p.id), ["naive", "daedalus", "monorepo", "business"]);
  for (const i of r.roadmap.items) assert.ok(i.product !== undefined, `${i.id} names no product`);
  for (const p of r.phases) assert.ok(["naive", "daedalus", "monorepo", "business"].includes(p.product), `${p.product} ${p.phase}`);
});
