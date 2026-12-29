// A step that reads the pages a record cites writes the record back, so it counts as a write beside another process (EE-617).
//   node packages/naive/src/checks/check-programs-sources-write-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems } from "../engine/action-controls.ts";
import { placeOf } from "../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten, type Program, type Task } from "../engine/program/program.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { asWritten } from "./check-programs.ts";

const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place;
const goals = (id: string, t: Task, writes: Program["writes"] = [Goal]): Program => process({ id: elementId(id), level: 3 }, {
  activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { [`${id}.N1.N1`]: t } }) },
  triggers: [{ kind: "record-state", type: Budget, state: "created" }], inputs: [], writes,
});
const drafts = task.worker.generate({ title: "draft", reads: [], writes: placeOf(Goal), schema: Goal.schema, prompt: { id: "g", text: "Draft" } });
const checks = task.code.sources({ title: "check what it cites", of: [placeOf(Goal)] });

test("a process that writes a type only by checking its sources clashes with another that writes it", () => {
  const clashes = controlProblems(asWritten([goals("9.1.1", checks), goals("9.1.2", drafts)], typeOf), { says: "", cap: 20, exceptions: [] }).filter((l) => l.startsWith("unordered writers"));
  assert.equal(clashes.length, 1);
});

test("the same holds for a process that lists nothing it writes", () => {
  const clashes = controlProblems(asWritten([goals("9.1.1", checks, []), goals("9.1.2", drafts)], typeOf), { says: "", cap: 20, exceptions: [] }).filter((l) => l.startsWith("unordered writers"));
  assert.equal(clashes.length, 1);
});
