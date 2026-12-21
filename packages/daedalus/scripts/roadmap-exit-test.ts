// Frozen acceptance tests for reading a phase's exit rows (D12 "The master roadmap" point 3, EE-418). The bug path of
// docs/master/models/roadmap-exit/no-exit-check.cfg: a phase read done from its items alone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { phaseRead, unmet } from "./roadmap-exit.ts";
import { derive, problems, report, type ExitRow, type Facts, type Item, type Roadmap } from "./roadmap-state.ts";

const row = (capability: string, met_by?: string): ExitRow => ({ capability, level: 7, evidence: `${capability} used`, ...(met_by ? { met_by } : {}) });
const item = (id: string): Item => ({ id, product: "naive", phase: 0, title: id, after: [], builds: [id], agreed_by: "EE-1" });
const plan = (exit: readonly ExitRow[]): Roadmap["plan"] =>
  ({ says: "", products: [{ id: "naive", title: "Naive" }], phases: [{ product: "naive", phase: 0, title: "zero", exit }], agreed_by: "EE-1" });
const facts = (builds: readonly string[]): Facts => ({ views: new Map(), decisions: new Map(), builds: new Set(builds) });

test("a row holds only when it names met_by", () => {
  assert.deepEqual(unmet([row("a"), row("b", "EE-5"), row("c")]).map((r) => r.capability), ["a", "c"]);
  assert.deepEqual(unmet([]), []);
});

test("a phase whose items are done reads exit-unmet until every row holds, and keeps its items' state otherwise", () => {
  assert.equal(phaseRead("done", [row("a"), row("b", "EE-5")]), "exit-unmet");
  assert.equal(phaseRead("done", [row("b", "EE-5")]), "done");
  assert.equal(phaseRead("done", []), "done");
  assert.equal(phaseRead("building", [row("a")]), "building");
});

test("derive and the report read the exit rows: no phase is done from its items alone", () => {
  const r: Roadmap = { plan: plan([row("the kit", undefined), row("the box", "cmsg_01TRojivaFzywKqAKrsycdv8Y179s9CnHEQ6f3bqWdhkTM")]), items: [item("a")] };
  const [p] = derive(r, facts(["a"]));
  assert.equal(p!.state, "exit-unmet");
  const out = report([p!]);
  assert.ok(out[0]!.endsWith(": exit-unmet"), out[0]);
  assert.ok(out.some((l) => l.includes("the kit") && l.includes("unmet")), out.join("\n"));
  assert.ok(out.some((l) => l.includes("the box") && l.includes("met by cmsg_01TRojivaFzywKqAKrsycdv8Y179s9CnHEQ6f3bqWdhkTM")), out.join("\n"));
  const met: Roadmap = { plan: plan([row("the kit", "EE-5")]), items: [item("a")] };
  assert.equal(derive(met, facts(["a"]))[0]!.state, "done");
});

test("met_by must cite a person's message or an EE id", () => {
  assert.deepEqual(problems({ plan: plan([row("x", "EE-5")]), items: [] }), []);
  assert.ok(problems({ plan: plan([row("x", "verified")]), items: [] }).some((p) => p.includes("met_by") && p.includes("x")));
});
