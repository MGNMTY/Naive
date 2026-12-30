// Two programs may change one field of one record type where one hands the record on to the other (EE-646, B15 condition
// AE-3): each step says in which states it writes, and no two of them meet in one state, or the later one's first change is
// itself the hand-over. The runner holds each step to what it says (../engine/program/handed-on-test.ts).
//   node packages/naive/src/checks/check-programs-handed-on-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems } from "../engine/action-controls.ts";
import { create, modify, placeOf, type ModifyAct } from "../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten, type Program } from "../engine/program/program.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Service } from "../records/types/service.record.ts";
import { asWritten } from "./check-programs.ts";

const typeOf = (place: string): string => place === placeOf(Service) ? Service.id : place;
const program = (id: string, ...acts: readonly ModifyAct[]): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: Object.fromEntries(acts.map((act, i) => [`${id}.N1.N${i + 1}`, task.code.compute({ title: "set", act, reads: [], compute: () => [] })])) }) },
  triggers: [{ kind: "record-state", type: Budget, state: "created" }], inputs: [],
});
const clashes = (...programs: readonly Program[]): number => controlProblems(asWritten(programs, typeOf), { says: "", cap: 20, exceptions: [] }).filter((l) => l.startsWith("unordered writers")).length;
/** Both orders, because the check names the lower id first. */
const both = (a: readonly ModifyAct[], b: readonly ModifyAct[]): readonly number[] => [clashes(program("8.2.1", ...a), program("8.2.3", ...b)), clashes(program("8.2.1", ...b), program("8.2.3", ...a))];

const makes = modify(Service, ["description"], { while: { field: "status", is: ["proposed"] } });
const adds = modify(Service, ["description"], { while: { field: "status", is: ["active", "retired"] } });
const takes = modify(Service, ["status", "description"], { while: { field: "status", is: ["proposed"], leaves: ["active"] } });

test("a maker that stops and a later process that starts only then pass, though both change one field", () => {
  assert.deepEqual(both([makes], [adds]), [0, 0]);
});
test("a later process whose first change is the hand-over passes, also where it writes on afterwards", () => {
  assert.deepEqual(both([makes], [takes]), [0, 0]);
  assert.deepEqual(both([makes], [takes, adds]), [0, 0]);
});
test("a maker that does not say when it stops is refused, and so is a later process that does not say when it starts", () => {
  assert.deepEqual(both([modify(Service, ["description"])], [adds]), [1, 1]);
  assert.deepEqual(both([makes], [modify(Service, ["description"])]), [1, 1]);
  assert.deepEqual(both([makes, modify(Service, ["description"])], [adds]), [1, 1], "one step that says nothing is enough");
});
test("two that write in one state are refused, and so is a take-over that leaves the record where the maker still writes", () => {
  assert.deepEqual(both([makes], [modify(Service, ["description"], { while: { field: "status", is: ["proposed", "active"] } })]), [1, 1]);
  assert.deepEqual(both([makes], [modify(Service, ["status", "description"], { while: { field: "status", is: ["proposed"], leaves: ["proposed", "active"] } })]), [1, 1]);
});
test("two later processes that change one field in one state are refused: only one takes over", () => {
  assert.deepEqual(both([adds], [adds]), [1, 1]);
});
test("steps are held against each other one by one: a step that says nothing hides no clash and makes none where it shares no field", () => {
  assert.deepEqual(both([makes, modify(Service, ["name"])], [adds]), [0, 0]);
  assert.deepEqual(both([makes, modify(Service, ["name"])], [adds, modify(Service, ["name"])]), [1, 1]);
});
test("steps whose names fit no record of the other are apart, whatever the rest of their programs write", () => {
  const mine = modify(Service, ["description"], { ids: ["mine-"] }), theirs = modify(Service, ["description"], { ids: ["theirs-"] }), any = modify(Service, ["name"]);
  assert.deepEqual(both([mine, any], [theirs]), [0, 0]);
  assert.deepEqual(both([mine, any], [modify(Service, ["description"])]), [1, 1]);
});
test("a program that also makes the records is judged by the steps that change them", () => {
  const maker = process({ id: elementId("8.2.1"), level: 3 }, { activities: { "8.2.1.N1": activity({ title: "a", entry: unwritten, exit: unchecked, tasks: {
    "8.2.1.N1.N1": task.code.compute({ title: "make", act: create(Service), reads: [], compute: () => [] }), "8.2.1.N1.N2": task.code.compute({ title: "again", act: makes, reads: [], compute: () => [] }),
  } }) }, triggers: [{ kind: "record-state", type: Budget, state: "created" }], inputs: [] });
  assert.equal(clashes(maker, program("8.2.3", adds)), 0);
});
