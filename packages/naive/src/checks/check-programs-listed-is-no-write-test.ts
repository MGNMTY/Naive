// A program counts as writing a record type beside another program only where one of its steps writes one (EE-617, B15
// condition AE-3). A type it only lists clashes with nothing, and clashes as before from the first step that writes it.
// What a listed type may start still counts, so a loop or a crowd of runs is seen before the step is written.
//   node packages/naive/src/checks/check-programs-listed-is-no-write-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems, newRuns } from "../engine/action-controls.ts";
import { modify, placeOf } from "../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten, type Program } from "../engine/program/program.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { asWritten } from "./check-programs.ts";

const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place === placeOf(Budget) ? Budget.id : place;
/** A program that lists goals. `steps` are how its tasks write one: a whole goal, or a change of its status. */
const goals = (id: string, ...steps: readonly ("whole" | "status")[]): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: Object.fromEntries(steps.map((s, i) => [`${id}.N1.N${i + 1}`, s === "whole"
    ? task.worker.generate({ title: "draft", reads: [], writes: placeOf(Goal), schema: Goal.schema, prompt: { id: "g", text: "Draft" } })
    : task.code.compute({ title: "set", act: modify(Goal, ["status"]), reads: [], compute: () => [] })])) }) },
  triggers: [{ kind: "record-state", type: Budget, state: "created" }], inputs: [], writes: [Goal],
});
const lists = (id: string, on: RecordHandle, writes: RecordHandle): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: {} }) },
  triggers: [{ kind: "record-state", type: on, state: "created" }], inputs: [], writes: [writes],
});
const clashes = (...programs: readonly Program[]): number => controlProblems(asWritten(programs, typeOf), { says: "", cap: 20, exceptions: [] }).filter((l) => l.startsWith("unordered writers")).length;

test("a process that only lists a type clashes with none that writes it, and with none that lists it too", () => {
  assert.equal(clashes(goals("9.1.1"), goals("9.1.2", "whole")), 0);
  assert.equal(clashes(goals("9.1.1", "whole"), goals("9.1.2")), 0, "whichever comes first");
  assert.equal(clashes(goals("9.1.1"), goals("9.1.2", "status")), 0);
  assert.equal(clashes(goals("9.1.1"), goals("9.1.2")), 0);
});
test("it clashes from the first step that writes one", () => {
  assert.equal(clashes(goals("9.1.1", "whole"), goals("9.1.2", "whole")), 1);
  assert.equal(clashes(goals("9.1.1", "status"), goals("9.1.2", "whole")), 1);
});
test("a third process that only lists the type hides no clash between two that write it", () => {
  assert.equal(clashes(goals("9.1.1"), goals("9.1.2", "whole"), goals("9.1.3", "whole")), 1);
});
test("what a listed type starts still counts", () => {
  const programs = asWritten([lists("9.1.1", Budget, Goal), lists("9.1.2", Goal, Budget)], typeOf);
  assert.deepEqual(newRuns(programs)({ kind: "start", program: "9.1.1" }), ["9.1.1", "9.1.2"]);
});
