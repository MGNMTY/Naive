// The derived kinds' rules (EE-354, C2.8 section 10.1): the module rule against the arch-graph model's `State` and
// `Truthful` on every input, the requirement rule against the requirement-state model's `State` on every input, the view,
// check and standard rules on each state, and each kind deriving through the edges the machine hands it.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Effective, NodeId, Stage } from "../../kernel/src/machine/machine.ts";
import { check, checkState, module, moduleState, requirement, requirementState, standard, standardState, view, viewState, REALIZES, type EdgeKind, type ModuleFacts, type RequirementFacts } from "./kinds.ts";

/** `State` of docs/master/daedalus/models/arch-graph/ArchGraph.tla, written out from the model. */
const tla = (f: ModuleFacts): string =>
  !f.declared && !f.here && !f.away ? "absent"
  : !f.declared ? "orphan"
  : f.away ? "misplaced"
  : !f.here ? "declared"
  : f.code ? "built" : "scaffolded";

const bools = [false, true] as const;
const every: ModuleFacts[] = bools.flatMap((declared) => bools.flatMap((here) => bools.flatMap((away) => bools.map((code) => ({ declared, here, away, code })))));

test("the module rule is the model's State on every input", () => {
  for (const f of every) assert.equal(moduleState(f), tla(f), JSON.stringify(f));
});

test("Truthful: the rule fails exactly the orphan and misplaced modules", () => {
  for (const f of every) {
    const checkFails = (!f.declared && (f.here || f.away)) || (f.declared && f.away);
    assert.equal(checkFails, ["orphan", "misplaced"].includes(moduleState(f)), JSON.stringify(f));
  }
});

test("the view rule: undesigned, designed, verified, built, done", () => {
  assert.equal(viewState({ onMain: false, verified: false, implemented: "no", openNotBuilt: 0 }), "undesigned");
  assert.equal(viewState({ onMain: true, verified: false, implemented: "no", openNotBuilt: 3 }), "designed");
  assert.equal(viewState({ onMain: true, verified: true, implemented: "partly", openNotBuilt: 3 }), "verified");
  assert.equal(viewState({ onMain: true, verified: true, implemented: "yes", openNotBuilt: 1 }), "built");
  assert.equal(viewState({ onMain: true, verified: true, implemented: "yes", openNotBuilt: 0 }), "done");
});

test("the check rule: a failing last run wins, then required, then registered", () => {
  assert.equal(checkState({ registered: false, required: false, lastRun: null }), "written");
  assert.equal(checkState({ registered: true, required: false, lastRun: "pass" }), "registered");
  assert.equal(checkState({ registered: true, required: true, lastRun: "pass" }), "required");
  assert.equal(checkState({ registered: true, required: true, lastRun: "fail" }), "failing");
});

test("the standard rule: recorded until adopted, then checked or unchecked", () => {
  assert.equal(standardState({ adopted: false, checked: "2026-11-19" }), "recorded");
  assert.equal(standardState({ adopted: true, checked: "2026-11-19" }), "checked");
  assert.equal(standardState({ adopted: true, checked: null }), "unchecked");
});

const node = (id: string, stage: Stage, s: string, data: unknown = null): Effective => ({
  id: id as NodeId, own: { s, data } as Effective["own"], stage, causes: [], standing: "sound" as Effective["standing"], level: null, capped_by: [],
});
const edges = (by: Partial<Record<EdgeKind, readonly Effective[]>>) => (e: EdgeKind): readonly Effective[] => by[e] ?? [];
const at = "2026-12-17T00:00:00Z" as Parameters<typeof module.derive>[1];

test("a module derives from its views and folders: built, scaffolded, misplaced, orphan when its view is gone", () => {
  const live = node("daedalus:view/D14", "done", "done");
  const gone = node("daedalus:view/D99", "gone", "undesigned");
  const here = (code: boolean) => node("folder/packages/daedalus", "done", "here", { code });
  const away = node("folder/scripts", "done", "away", { code: true });
  assert.equal(module.derive(edges({ [REALIZES]: [live], contains: [here(true)] }), at).s, "built");
  assert.equal(module.derive(edges({ [REALIZES]: [live], contains: [here(false)] }), at).s, "scaffolded");
  assert.equal(module.derive(edges({ [REALIZES]: [live], contains: [away] }), at).s, "misplaced");
  assert.equal(module.derive(edges({ [REALIZES]: [gone], contains: [here(true)] }), at).s, "orphan");
  assert.equal(module.derive(edges({ [REALIZES]: [live] }), at).s, "declared");
});

test("view, check and standard derive from the one record they cite", () => {
  const cites = (data: unknown) => edges({ "naive:cites": [node("record/x", "done", "written", data)] });
  assert.equal(view.derive(cites({ onMain: true, verified: true, implemented: "partly", openNotBuilt: 2 }), at).s, "verified");
  assert.equal(check.derive(cites({ registered: true, required: false, lastRun: "pass" }), at).s, "registered");
  assert.equal(standard.derive(cites({ adopted: true, checked: null }), at).s, "unchecked");
});

/** `State` of docs/master/daedalus/models/requirement-state/RequirementState.tla, written out from the model. */
const requirementTla = (f: RequirementFacts): string =>
  !f.coded ? "not-built"
  : f.proof === "none" ? "built"
  : f.proof === "waits" ? "waiting"
  : f.current === "failed" ? "failing"
  : f.current === "passed" ? (f.proof === "stands-in" ? "stand-in" : "passing")
  : f.current === "empty" ? "built"
  : f.ranBefore ? "stale" : "built";

test("the requirement rule is the model's State on every input, and only a run on today's code says passing or failing", () => {
  for (const coded of bools) for (const proof of ["runs", "stands-in", "waits", "none"] as const) for (const current of ["passed", "failed", "empty", null] as const) for (const ranBefore of bools) {
    const f: RequirementFacts = { coded, proof, current, ranBefore };
    const s = requirementState(f);
    assert.equal(s, requirementTla(f), JSON.stringify(f));
    if (s === "passing" || s === "failing") assert.equal(current, s === "passing" ? "passed" : "failed");
    if (s === "passing") assert.equal(proof, "runs", "a stand-in is never the real thing");
    assert.equal(requirement.derive(edges({ "naive:cites": [node("record/r", "done", "read", f)] }), at).s, s);
  }
  assert.equal(requirement.derive(edges({}), at).s, "not-built", "a requirement nobody read is not built, never passing");
});
