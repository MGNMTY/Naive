// Two programs one action starts may change one field of one record type when in both only a person's answer changes it
// (EE-618): the second question is put again by what stands then (../engine/program/two-askers-test.ts). A field a model
// or code changes belongs to one program.
//   node packages/naive/src/checks/check-programs-two-askers-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems, fanOut, unorderedWriters } from "../engine/action-controls.ts";
import { create, modify, modifyRaised, placeOf, type Act } from "../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten, type Program, type Task } from "../engine/program/program.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { Request } from "../records/types/request.record.ts";
import { asWritten } from "./check-programs.ts";

const A = "9.1.1", B = "9.1.2", C = "9.1.3";
const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place === placeOf(Request) ? Request.id : place;
const byCode = (act: Act): Task => task.code.compute({ title: "write", act, reads: [], compute: () => [] });
const byModel = (act: Act): Task => task.worker.generate({ title: "draft", act, reads: [], fills: [], prompt: { id: "g", text: "Draft" } });
const byPerson = (act: Act): Task => task.person({ title: "ask", act, reads: [], asks: { id: "a", text: "Which?" }, confirm: {} });
/** A person answers about a request, and code writes this beside it. */
const besideAnswer = (act: Act): Task => task.person({ title: "ask", act: modify(Request, ["status"]), reads: [], asks: { id: "a", text: "Which?" }, confirm: {}, puts: [{ act, records: () => [] }] });
const prog = (id: string, tasks: readonly Task[]): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: Object.fromEntries(tasks.map((t, i) => [`${id}.N1.N${i + 1}`, t])) }) },
  triggers: [{ kind: "record-state", type: Budget, state: "created" }],
});
const both = (b: readonly Task[], c: readonly Task[]) => asWritten([process({ id: elementId(A), level: 3 }, { activities: {}, triggers: [{ kind: "request" }], writes: [Budget] }), prog(B, b), prog(C, c)], typeOf);
const pairs = (b: readonly Task[], c: readonly Task[]): string[] => { const p = both(b, c); return unorderedWriters(p, fanOut(p)({ kind: "start", program: A })).map((r) => `${r.writers.join(" ")} ${r.record}`); };
const pair = [`${B} ${C} goal`], status = modify(Goal, ["status"]);

test("two that each ask a person about one field pass, though one also makes new records or changes another field by code", () => {
  assert.deepEqual(pairs([byPerson(status)], [byPerson(status)]), []);
  assert.deepEqual(pairs([byPerson(status), byCode(create(Goal))], [byPerson(status), byCode(modify(Goal, ["owner"]))]), []);
});
test("a field a model or code changes in either is refused, whichever comes first", () => {
  for (const by of [byModel, byCode]) {
    assert.deepEqual(pairs([by(status)], [byPerson(status)]), pair, by.name);
    assert.deepEqual(pairs([byPerson(status)], [by(status)]), pair, by.name);
    assert.deepEqual(pairs([by(status)], [by(status)]), pair, by.name);
  }
});
test("a field a program both asks about and changes by itself is not a person's alone", () => {
  assert.deepEqual(pairs([byPerson(status), byModel(status)], [byPerson(status)]), pair);
  assert.deepEqual(pairs([byPerson(status)], [byPerson(status), byCode(status)]), pair);
});
test("one field each asks about does not excuse another that a model changes", () => {
  assert.deepEqual(pairs([byPerson(status), byModel(modify(Goal, ["owner"]))], [byPerson(status), byPerson(modify(Goal, ["owner"]))]), pair);
});
test("what a yes writes beside the record it is about was not shown as it stands, so it is no answer to it", () => {
  assert.deepEqual(pairs([besideAnswer(status)], [byPerson(status)]), pair);
});
test("a model's change of the records it raised itself still clashes with a question about any of them", () => {
  assert.deepEqual(pairs([byModel(modifyRaised(Request, ["about"]))], [byPerson(modify(Request, ["about"]))]), [`${B} ${C} request`]);
});
test("the refusal says that leaving the field to a person settles it", () => {
  const found = controlProblems(both([byModel(status)], [byPerson(status)]), { says: "", cap: 20, exceptions: [] });
  assert.ok(found.length === 1 && found[0]?.includes("only a person's answer"), found.join("\n"));
});
