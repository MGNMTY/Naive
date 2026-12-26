// The programs check's rules, each broken on a copy of a small tree (B4, EE-340).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect } from "effect";
import { open, type Element } from "../functions/metamodel/element.ts";
import { create, modify, placeOf } from "../engine/program/acts.ts";
import type { CodeStep } from "../engine/program/code.ts";
import { activity, asking, has, met, process, task, unchecked, unwritten, type Activity, type Check, type Program, type ProgramTrigger } from "../engine/program/program.ts";
import { actProblems, askProblems, bareTasks, holeCounts, programProblems, subjectProblems, type Baseline } from "./check-programs.ts";
import { Bug } from "../records/types/bug.record.ts";
import { elementId } from "../core/element-id.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { ReturnAuthorisation } from "../records/types/return-authorisation.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { SupportCase } from "../records/types/support-case.record.ts";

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
test("an activity that can start and has no exit check fails", () => {
  const bad = [prog("1.1.1", { "1.1.1.1": activity({ title: "a", entry: has(placeOf(Goal)), exit: unchecked, tasks: { "1.1.1.1.N1": task.code.rule("r", body) } }) }), good[1] as Program];
  assert.match(programProblems(bad, elements, [body, loose], baseline).join("\n"), /1\.1\.1\.1: it can start and nothing says when it is done/);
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

// A program that runs once for each support case: 6.2.2 cut down to its intake and one activity of a case's own run.
const names = new Map([SupportCase, ReturnAuthorisation, Goal].map((t) => [placeOf(t), t.id]));
const makes = <T extends object>(t: RecordHandle & { readonly view: () => { readonly Type: T } }) => task.code.compute({ title: "make", act: create(t), reads: [], compute: () => [] });
const perCase = (over: { readonly intake?: Activity["tasks"]; readonly own?: Partial<Activity>; readonly triggers?: readonly ProgramTrigger[] }) => subjectProblems(process({ id: elementId("6.2.2"), level: 3 }, { subject: SupportCase, triggers: over.triggers ?? [{ kind: "record-state", type: Bug, state: "created" }], activities: {
  "6.2.2.1": activity({ title: "open", entry: unwritten, exit: unchecked, tasks: { "6.2.2.1.N1": makes(SupportCase), ...over.intake } }),
  "6.2.2.2": activity({ title: "reply", entry: has(placeOf(SupportCase)), exit: unchecked, tasks: { "6.2.2.2.N1": makes(ReturnAuthorisation) }, ...over.own }),
} }), (place) => names.get(place) ?? null);
const ask = task.person({ title: "Allow the case", act: modify(SupportCase, ["status"]), reads: [SupportCase], asks: { id: "allow-case", text: "Allow it?" }, confirm: { status: "open" } });
const everyCase: Check = { says: "every contact has a case", reads: [placeOf(SupportCase)], check: () => ({ ok: true, why: "" }) };
test("a program that runs once for each case, whose every record names the case, passes", () => {
  assert.deepEqual(perCase({}), []);
});
test("a case's run that writes a record type with no way to name the case fails", () => {
  assert.deepEqual(perCase({ own: { tasks: { "6.2.2.2.N1": makes(Goal) } } }), ["6.2.2.2.N1: works on goal, which has no declared reference to support-case, so no run can tell whose it is (B15 PS-4)"]);
});
test("an intake that asks a person fails, and so does an activity that waits for the intake to be met", () => {
  assert.match(perCase({ intake: { "6.2.2.1.N2": ask, "6.2.2.1.N3": makes(SupportCase) } }).join(), /^6\.2\.2\.1\.N2: asks a person inside the intake/);
  assert.match(perCase({ own: { entry: met("6.2.2.1") } }).join(), /^6\.2\.2\.2: waits for an activity of the intake to be met/);
});
test("an activity that makes the case and then has a person accept it passes, once the making has a check of its own", () => {
  const noticed = { ...makes(SupportCase), check: everyCase };
  assert.match(perCase({ intake: { "6.2.2.1.N2": ask } }).join(), /^6\.2\.2\.1\.N1: is the last task of its activity the intake runs and has no check of its own/);
  assert.deepEqual(perCase({ intake: { "6.2.2.1.N1": noticed, "6.2.2.1.N2": ask }, own: { entry: met("6.2.2.1") } }), [], "the case's own run finishes the activity, so the next one may wait for it");
  assert.match(perCase({ intake: { "6.2.2.1.N1": noticed, "6.2.2.1.N2": ask }, own: { entry: met("6.2.2.1"), tasks: { "6.2.2.2.N1": makes(SupportCase) } } }).join(), /^6\.2\.2\.2: waits for an activity that each support-case's own run finishes/);
  assert.match(perCase({ intake: { "6.2.2.1.N1": noticed, "6.2.2.1.N2": ask }, triggers: [{ kind: "schedule", every: "weekly" }] }).join(), /^6\.2\.2: listens for no record's state/);
});
test("a program whose every activity makes its subject has no run left for one, and fails", () => {
  assert.match(perCase({ own: { tasks: { "6.2.2.2.N1": makes(SupportCase) } } }).join(), /every activity makes a support-case/);
});
test("a written task that writes with no act fails unless it is listed, and a listed one that names its act must leave the list", () => {
  const every = { title: "a", entry: unwritten, exit: unchecked };
  const prompt = { id: "p", text: "P" };
  const written = (tasks: Program["activities"][string]["tasks"]) => [prog("1.1.1", { "1.1.1.1": activity({ ...every, tasks: { "1.1.1.1.N1": task.code.rule("r", body), ...tasks } }) }), good[1] as Program];
  const bare = written({
    "1.1.1.1.N2": task.code.compute({ title: "c", reads: [], writes: "product/bugs", compute: () => [] }),
    "1.1.1.1.N3": task.code.sources({ title: "s", of: ["product/bugs"] }),
    "1.1.1.1.N4": task.person({ title: "p", reads: [], writes: "product/bugs", asks: prompt, confirm: {} }),
    "1.1.1.1.N5": task.worker.generate({ title: "g", reads: [], writes: "product/bugs", schema: "bug.schema.json", prompt }),
  });
  const ids = ["1.1.1.1.N2", "1.1.1.1.N3", "1.1.1.1.N4", "1.1.1.1.N5"];
  assert.deepEqual(bareTasks(bare), ids);
  assert.deepEqual(programProblems(bare, elements, [body, loose], baseline), []);
  const found = actProblems(bare, []);
  for (const id of ids) assert.ok(found.some((p) => p.startsWith(`${id}: writes a record and names no act`)), id);
  assert.deepEqual(actProblems(bare, ids), []);
  const acted = written({
    "1.1.1.1.N2": task.code.compute({ title: "c", act: modify(Bug, ["severity"]), reads: [], compute: () => [] }),
    "1.1.1.1.N4": task.person({ title: "p", act: create(Bug), reads: [], asks: prompt, confirm: {} }),
    "1.1.1.1.N6": task.worker.judge({ title: "j", judges: "product/bugs", question: prompt, answers: ["yes", "no"] }),
  });
  assert.deepEqual(actProblems(acted, []), []);
  assert.match(actProblems(acted, ["1.1.1.1.N2"]).join("\n"), /1\.1\.1\.1\.N2: names its act now, or is gone/);
});

test("a question no table could answer fails, and one a column holds passes", () => {
  const column = (field: string, type: "text" | "timestamptz") => ({ field, name: field, type, required: false });
  const tables = [{ type: Goal.id, name: "goal", columns: [column("kind", "text"), column("due", "timestamptz")], inRest: ["measures"] }];
  const asks = (...all: NonNullable<Program["asks"]>) => askProblems([{ ...prog("1.1.1", { "1.1.1.1": activity({ title: "a", entry: has(placeOf(Goal)), exit: unchecked, tasks: {} }) }), asks: all }], tables).join("\n");
  assert.equal(asks(asking(Goal, { kind: "venture" })), "");
  assert.match(asks({ type: Goal, where: { measures: "x" } }), /by measures, which has no column/);
  assert.match(asks({ type: Goal, where: { due: "2026-12-26" } }), /by due, which has no column a value can be compared with/);
  assert.match(asks({ type: Goal, where: {} }), /about no field/);
  assert.match(asks(asking(Goal, { kind: "venture" }), asking(Goal, { kind: "team" })), /two questions of one record type/);
  assert.match(asks({ type: Bug, where: { status: "open" } }), /which it never reads[\s\S]*no table of its own/);
});
