// The programs check's rules, each broken on a copy of a small tree (B4, EE-340).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { open, type Element } from "../functions/metamodel/element.ts";
import type { CodeStep } from "../engine/element-code/types.ts";
import { activity, process, task, unchecked, unwritten, type Program } from "../engine/program/program.ts";
import { holeCounts, programProblems, type Baseline } from "./check-programs.ts";
import { elementId } from "../core/element-id.ts";

const el = (id: string, level: Element["level"], parent: string): Element => open({ id, level, parent: elementId(parent), pcf_id: null });
const elements = [el("1.1", 2, "1.0"), el("1.1.1", 3, "1.1"), el("1.1.1.1", 4, "1.1.1"), el("1.1.2", 3, "1.1")];
const body: CodeStep = { element: "1.1.1.1", from: "strategy/w", step: "s", kind: "body", run: () => Effect.succeed({ ok: true, why: "" }) };
const loose: CodeStep = { element: null, from: "strategy/review", step: "r", kind: "body", run: () => Effect.succeed({ ok: true, why: "" }) };
const prog = (id: string, acts: Program["activities"]): Program => process(elements.find((e) => e.id === id) as Element, { activities: acts });
const good = [
  prog("1.1.1", { "1.1.1.1": activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { "1.1.1.1.N1": task.code.rule("r", body) } }) }),
  prog("1.1.2", {}),
];
const baseline: Baseline = { says: "", holes: holeCounts(good), waiting: [{ key: "strategy/review#r#body", why: "an intake" }] };

test("the tree as generated passes", () => {
  assert.deepEqual(programProblems(good, elements, [body, loose], baseline), []);
});
test("a process with no program, and two programs for one process, fail", () => {
  assert.match(programProblems([good[0] as Program], elements, [body, loose], baseline).join("\n"), /1\.1\.2: a level 3 process with no program/);
  assert.match(programProblems([...good, good[1] as Program], elements, [body, loose], baseline).join("\n"), /1\.1\.2: two programs/);
});
test("an activity or task that is neither an APQC child nor numbered parent.N fails, and so does a missing child", () => {
  const bad = [prog("1.1.1", { "1.1.1.9": activity({ title: "x", entry: unwritten, exit: unchecked, tasks: { "1.1.1.9.X": task.hole("t", "w") } }) }), good[1] as Program];
  const p = programProblems(bad, elements, [loose], { ...baseline, holes: { "1": 99 } }).join("\n");
  assert.match(p, /activity 1\.1\.1\.9 is neither/);
  assert.match(p, /task 1\.1\.1\.9\.X is neither/);
  assert.match(p, /its level 4 child 1\.1\.1\.1 has no activity/);
});
test("a code step attached nowhere, attached twice, or attached while listed as waiting fails", () => {
  assert.match(programProblems([prog("1.1.1", { "1.1.1.1": activity({ title: "a", entry: unwritten, exit: unchecked, tasks: {} }) }), good[1] as Program], elements, [body, loose], { ...baseline, holes: { "1": 99 } }).join("\n"), /strategy\/w#s#body: attached to no program/);
  const twice = [prog("1.1.1", { "1.1.1.1": activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { "1.1.1.1.N1": task.code.rule("r", body), "1.1.1.1.N2": task.code.rule("r", body) } }) }), good[1] as Program];
  assert.match(programProblems(twice, elements, [body, loose], { ...baseline, holes: { "1": 99 } }).join("\n"), /attached 2 times/);
  assert.match(programProblems(good, elements, [body, loose], { ...baseline, waiting: [...baseline.waiting, { key: "strategy/w#s#body", why: "x" }] }).join("\n"), /attached now, so remove it/);
});
test("holes past the baseline fail, and the baseline only shrinks", () => {
  assert.match(programProblems(good, elements, [body, loose], { ...baseline, holes: { "1": 0 } }).join("\n"), /function 1: \d+ program holes, more than the baseline 0/);
});
