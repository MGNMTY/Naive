// Two programs one action starts may write one record type side by side when every write of both names what it does: the
// fields it changes, or that it makes a new record (EE-608). A shared field, or a write that names nothing, is refused.
//   node packages/naive/src/checks/check-programs-shared-record-test.ts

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
const byAct = (act: Act): Task => task.code.compute({ title: "write", act, reads: [], compute: () => [] });
const wholeGoal: Task = task.worker.generate({ title: "draft", reads: [], writes: Goal.id, schema: Goal.schema, prompt: { id: "g", text: "Draft" } });
const prog = (id: string, tasks: readonly Task[]): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: Object.fromEntries(tasks.map((t, i) => [`${id}.N1.N${i + 1}`, t])) }) },
  triggers: [{ kind: "record-state", type: Budget, state: "created" }],
});
/** A program whose one write starts both, and the two. */
const both = (b: readonly Task[], c: readonly Task[]) => asWritten([process({ id: elementId(A), level: 3 }, { activities: {}, triggers: [{ kind: "request" }], writes: [Budget] }), prog(B, b), prog(C, c)], typeOf);
const pairs = (b: readonly Task[], c: readonly Task[]): string[] => { const p = both(b, c); return unorderedWriters(p, fanOut(p)({ kind: "start", program: A })).map((r) => `${r.writers.join(" ")} ${r.record}`); };
const pair = [`${B} ${C} goal`];

test("one that makes new records and one that changes a named field of any record pass, whichever comes first", () => {
  assert.deepEqual(pairs([byAct(create(Goal))], [byAct(modify(Goal, ["status"]))]), []);
  assert.deepEqual(pairs([byAct(modify(Goal, ["status"]))], [byAct(create(Goal))]), []);
});

test("two that change different fields pass, though one or both also make new records", () => {
  const b = byAct(modify(Goal, ["status"])), c = byAct(modify(Goal, ["owner"]));
  assert.deepEqual(pairs([b, byAct(create(Goal))], [c]), []);
  assert.deepEqual(pairs([b, byAct(create(Goal))], [c, byAct(create(Goal))]), []);
});

test("one field both change is refused, and so is one among several, whether or not one also makes new records", () => {
  assert.deepEqual(pairs([byAct(modify(Goal, ["status"]))], [byAct(modify(Goal, ["status"]))]), pair);
  assert.deepEqual(pairs([byAct(modify(Goal, ["owner", "status"])), byAct(create(Goal))], [byAct(modify(Goal, ["status"]))]), pair);
});

test("a field one changes on any record and the other on the records it raised itself is still shared", () => {
  assert.deepEqual(pairs([byAct(modify(Request, ["about"]))], [byAct(modifyRaised(Request, ["about"])), byAct(create(Request))]), [`${B} ${C} request`]);
});

test("a write that names nothing is refused beside a create and beside a change, also when the program names its other writes", () => {
  assert.deepEqual(pairs([wholeGoal], [byAct(create(Goal))]), pair);
  assert.deepEqual(pairs([wholeGoal], [byAct(modify(Goal, ["status"]))]), pair);
  assert.deepEqual(pairs([wholeGoal, byAct(create(Goal))], [byAct(modify(Goal, ["status"]))]), pair);
});

test("the refusal says that naming different fields settles it", () => {
  const found = controlProblems(both([wholeGoal], [byAct(create(Goal))]), { says: "", cap: 20, exceptions: [] });
  assert.equal(found.length, 1);
  assert.ok(found[0]?.includes("change different fields"), found[0]);
});
