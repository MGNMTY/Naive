// The limit on how many runs one action starts counts a write as the one write it is: a new record or a change of one
// that stands, in one state, with one value in each field. A program that waits for something else is not started by it.
//   node packages/naive/src/checks/check-programs-one-write-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems, fanOut, newRuns, type FanOutSetting } from "../engine/action-controls.ts";
import type { Action } from "../engine/action-effects.ts";
import { activity, changed, process, reaches, unchecked, unwritten, type Program, type ProgramTrigger } from "../engine/program/program.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { Request } from "../records/types/request.record.ts";
import { SupportCase } from "../records/types/support-case.record.ts";
import { asWritten } from "./check-programs.ts";

const prog = (id: string, triggers: readonly ProgramTrigger[], writes: readonly RecordHandle[] = []): Program =>
  process({ id: elementId(id), level: 3 }, { activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: {} }) }, triggers, writes });
const group = (n: number, of: number, ...triggers: readonly ProgramTrigger[]): Program[] => Array.from({ length: of }, (_, i) => prog(`9.${n}.${i + 1}`, triggers));
const write = (type: RecordHandle): Action => ({ kind: "write", record: type.id });
const starts = (programs: readonly Program[], type: RecordHandle): number => newRuns(asWritten(programs))(write(type)).length;
const cap: FanOutSetting = { says: "", cap: 20, exceptions: [] };
const opened = reaches(SupportCase, "created", {}), closed = reaches(SupportCase, "closed", {}), reworded = changed(SupportCase, ["summary"]);

test("a new record and a change of one that stands are two writes, and the larger of the two is counted", () => {
  assert.equal(starts([...group(1, 3, opened), ...group(2, 2, reworded)], SupportCase), 3);
  assert.equal(starts([...group(1, 2, opened), ...group(2, 3, reworded)], SupportCase), 3);
});

test("one record that waits for either is counted in both", () => {
  assert.equal(starts([...group(1, 3, opened), ...group(2, 2, reworded), ...group(3, 1, opened, reworded)], SupportCase), 4);
});

test("a write may change a field and move the record on at once, so those two are counted together", () => {
  assert.equal(starts([...group(1, 3, closed), ...group(2, 2, reworded)], SupportCase), 5);
});

test("a record can be made in the state it is waited for in, so a new one starts both", () => {
  assert.equal(starts([...group(1, 3, closed), ...group(2, 2, opened)], SupportCase), 5);
});

test("a record is in one state, so programs that wait for different states are never started by one write", () => {
  assert.equal(starts([...group(1, 3, closed), ...group(2, 2, reaches(SupportCase, "solved", {}))], SupportCase), 3);
});

test("a field holds one value, so programs that wait for different values are never started by one write, and one that names none always is", () => {
  const wants = (...w: [string, ...string[]]): ProgramTrigger => reaches(Request, "created", { wants: w });
  assert.equal(starts([...group(1, 3, wants("budget")), ...group(2, 2, wants("goal")), ...group(3, 1, reaches(Request, "created", {}))], Request), 4);
  assert.equal(starts([...group(1, 3, wants("budget")), ...group(2, 2, wants("goal", "budget"))], Request), 5);
});

test("what a started program sets off is still counted, all the way down", () => {
  const set = [prog("9.1.1", [opened], [Request]), prog("9.2.1", [reworded]), ...group(3, 4, reaches(Request, "created", {}))];
  assert.equal(starts(set, SupportCase), 5);
});

test("twenty-one programs that one write really starts still pass the limit of 20", () => {
  const over = (programs: readonly Program[]): number => controlProblems(asWritten(programs), cap).filter((p) => p.includes("AE-2")).length;
  assert.equal(over([...group(1, 11, opened), ...group(2, 10, reworded)]), 0);
  assert.equal(over(group(1, 21, opened)), 1);
  assert.equal(over([...group(1, 11, closed), ...group(2, 10, reworded)]), 1);
});

test("the check for two writers of one record still looks at every program the type may start", () => {
  assert.equal(fanOut(asWritten([...group(1, 3, opened), ...group(2, 2, reworded)]))(write(SupportCase)).length, 5);
});
