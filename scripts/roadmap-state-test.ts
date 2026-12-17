// The roadmap's state (D12): a view's level from its records, the roadmap's problems, and items derived in order.
import { test } from "node:test";
import assert from "node:assert/strict";
import { derive, factsOf, header, problems, report, viewLevel, type Facts, type Item, type Roadmap, type ViewFacts } from "./roadmap-state.ts";

const readme = (fold: string, implemented: string, stage: string) =>
  [`| Stage (ISO/IEC/IEEE 15288) | ${stage} |`, `| Implemented | ${implemented} |`, `| Fold pass | ${fold} |`].join("\n");
const facts = (o: Partial<ViewFacts> = {}): ViewFacts =>
  ({ verified: true, hasGapTable: true, implemented: true, openLines: 0, stageDone: true, ...o });
type Row = { id: string; phase: number; title: string; after: string[]; views: string[]; milestone?: boolean };
const roadmap = (rows: readonly Row[]): Roadmap => ({
  plan: { says: "", phases: [{ phase: 0, title: "zero" }, { phase: 1, title: "one" }], agreed_by: "EE-1" },
  items: rows.map((r): Item => ({ ...r, agreed_by: "EE-1" })),
});
const withViews = (views: ReadonlyMap<string, ViewFacts>): Facts => ({ views, decisions: new Map(), builds: new Set() });

test("a view's level is the first of its own gates it fails", () => {
  assert.equal(viewLevel(undefined), "undesigned");
  assert.equal(viewLevel(facts({ verified: false })), "undesigned");
  assert.equal(viewLevel(facts({ hasGapTable: false })), "gapped");
  assert.equal(viewLevel(facts({ implemented: false })), "building");
  assert.equal(viewLevel(facts({ openLines: 2 })), "built");
  assert.equal(viewLevel(facts({ stageDone: false })), "built");
  assert.equal(viewLevel(facts()), "done");
});
test("the facts come from the header, the gap table list and the ledger count", () => {
  const f = factsOf("D12", readme("verified by Torian 21:46Z", "yes", "implemented and verified"), new Set(["view:B4"]), 0);
  assert.deepEqual(f, { verified: true, hasGapTable: true, implemented: true, openLines: 0, stageDone: true });
  const g = factsOf("B4", readme("folded", "partly: x", "design definition"), new Set(["view:B4"]), 3);
  assert.deepEqual(g, { verified: false, hasGapTable: false, implemented: false, openLines: 3, stageDone: false });
  assert.equal(header(readme("a", "no", "s"), "Implemented"), "no");
});
test("problems: an unknown item, a duplicate and a cycle", () => {
  const p = problems(roadmap([
    { id: "a", phase: 0, title: "", after: ["z"], views: [] },
    { id: "a", phase: 0, title: "", after: [], views: [] },
  ]));
  assert.ok(p.some((x) => x.startsWith("duplicate item a")));
  assert.ok(p.some((x) => x.includes("unknown item z")));
  const c = problems(roadmap([
    { id: "a", phase: 0, title: "", after: ["b"], views: [] },
    { id: "b", phase: 0, title: "", after: ["a"], views: [] },
  ]));
  assert.ok(c.some((x) => x.startsWith("cycle")));
  assert.deepEqual(problems(roadmap([{ id: "a", phase: 0, title: "", after: [], views: [] }])), []);
});
test("items derive in dependency order, and a phase takes its earliest item", () => {
  const r = roadmap([
    { id: "a", phase: 0, title: "A", after: [], views: ["B1"] },
    { id: "b", phase: 1, title: "B", after: ["a"], views: ["B2"] },
    { id: "m", phase: 1, title: "M", after: ["a"], views: [], milestone: true },
  ]);
  const views = new Map([["B1", facts({ implemented: false })], ["B2", facts()]]);
  const [p0, p1] = derive(r, withViews(views));
  assert.equal(p0!.items[0]!.state, "building");
  assert.equal(p1!.items[0]!.state, "waiting");
  assert.deepEqual(p1!.items[0]!.views, { B2: "done" });
  assert.equal(p1!.items[1]!.state, "waiting");
  assert.equal(p1!.state, "waiting");
  assert.ok(report([p0!, p1!]).some((l) => l.includes("its views: B2 done")));
});
test("the TLC bug path: when B1 is finished, b is done on the next read with nothing rewritten", () => {
  const r = roadmap([
    { id: "a", phase: 0, title: "A", after: [], views: ["B1"] },
    { id: "b", phase: 1, title: "B", after: ["a"], views: ["B2"] },
  ]);
  assert.equal(derive(r, withViews(new Map([["B1", facts({ openLines: 1 })], ["B2", facts()]])))[1]!.state, "waiting");
  assert.equal(derive(r, withViews(new Map([["B1", facts()], ["B2", facts()]])))[1]!.state, "done");
});
