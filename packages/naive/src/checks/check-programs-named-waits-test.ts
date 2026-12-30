// A program that waits for a record may say which ones it means, by how their ids begin. The runner starts it for those
// only, and the checks count it for those only.
//   node packages/naive/src/checks/check-programs-named-waits-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { controlProblems, fanOut, newRuns, type FanOutSetting } from "../engine/action-controls.ts";
import type { Action } from "../engine/action-effects.ts";
import { due, type DueProgram, type Written } from "../engine/due.ts";
import { modify, placeOf } from "../engine/program/acts.ts";
import { activity, changed, process, reaches, task, unchecked, unwritten, type Program, type ProgramTrigger } from "../engine/program/program.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import { Metric } from "../records/types/metric.record.ts";
import { SupportCase } from "../records/types/support-case.record.ts";
import { asWritten } from "./check-programs.ts";

const answered = (...ids: [string, ...string[]]): ProgramTrigger => changed(DecisionRecord, ["answer"], { ids });
const any = changed(DecisionRecord, ["answer"]);
const prog = (id: string, triggers: readonly ProgramTrigger[], answers?: [string, ...string[]]): Program =>
  process({ id: elementId(id), level: 3 }, {
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: answers ? { [`${id}.N1.N1`]: task.code.compute({ title: "answer", act: modify(DecisionRecord, ["answer"], { ids: answers }), reads: [], compute: () => [] }) } : {} }) },
    triggers,
  });
const write = (type: RecordHandle): Action => ({ kind: "write", record: type.id });
const start = (program: string): Action => ({ kind: "start", program });
const typeOf = (place: string): string => (place === placeOf(DecisionRecord) ? DecisionRecord.id : place);
const starts = (programs: readonly Program[], action: Action): readonly string[] => newRuns(asWritten(programs, typeOf))(action);
const cap: FanOutSetting = { says: "", cap: 20, exceptions: [] };

/** Whether one written decision makes a program due that listens for `t`. */
const isDue = (t: Partial<Extract<DueProgram["triggers"][number], { readonly kind: "record-state" }>>, written: Partial<Written>): { readonly status: string, readonly why: string } => {
  const program: DueProgram = { key: "f/a", function: "f", title: "a", triggers: [{ kind: "record-state", type: "company/decisions", fields: ["answer"], ...t } as DueProgram["triggers"][number]] };
  const [e] = due([program], [], [{ route: "company/decisions/lease-berlin", at: "2026-06-02T00:00:00.000Z", reached: [], changed: ["answer"], ...written }], "2026-06-03T00:00:00.000Z");
  return { status: e!.status, why: e!.why };
};

test("the runner starts a program only for a record whose id begins as it says", () => {
  assert.equal(isDue({ ids: ["lease-"] }, {}).status, "due");
  assert.equal(isDue({ ids: ["loan-", "lease-"] }, {}).status, "due");
  assert.equal(isDue({ ids: ["loan-"] }, {}).status, "not-due");
  assert.equal(isDue({}, {}).status, "due", "one that names none waits for every record of the type");
});

test("the name does not stand in for the change: a record it means that changed something else starts nothing", () => {
  assert.equal(isDue({ ids: ["lease-"] }, { changed: ["question"] }).status, "not-due");
});

test("a program that waits for a state names its records in the same way", () => {
  const closed = (ids: readonly [string, ...string[]], route: string): string => isDue({ fields: undefined, state: "decided", ids }, { route, reached: ["decided"] }).status;
  assert.deepEqual([closed(["lease-"], "company/decisions/lease-berlin"), closed(["loan-"], "company/decisions/lease-berlin")], ["due", "not-due"]);
});

test("a write whose content was not kept still counts for a record it names, and for no other", () => {
  const lost = { reached: undefined, changed: undefined };
  assert.deepEqual([isDue({ ids: ["lease-"] }, lost).status, isDue({ ids: ["loan-"] }, lost).status], ["due", "not-due"]);
});

test("naive due says which records it waits for", () => {
  assert.match(isDue({ ids: ["loan-", "debt-"] }, {}).why, /it starts when answer of a record of it whose id begins with loan- or debt- changes\.$/);
});

test("the limit counts one answered decision as one: programs that wait for different names are never started together", () => {
  assert.equal(starts([prog("9.1.1", [answered("lease-")]), prog("9.1.2", [answered("loan-")]), prog("9.1.3", [any])], write(DecisionRecord)).length, 2);
});

test("a name that begins with another's is a record of both", () => {
  assert.equal(starts([prog("9.1.1", [answered("lease-")]), prog("9.1.2", [answered("lease-berlin-")])], write(DecisionRecord)).length, 2);
});

test("a program that writes only records of one name does not start one that waits for another", () => {
  const writer = prog("9.1.1", [{ kind: "request" }], ["lease-"]);
  assert.deepEqual(starts([writer, prog("9.1.2", [answered("lease-berlin-")]), prog("9.1.3", [answered("loan-")]), prog("9.1.4", [any])], start("9.1.1")), ["9.1.1", "9.1.2", "9.1.4"]);
});

test("a program is started when any one of its waits is met, each with its own names", () => {
  const writer = prog("9.1.1", [{ kind: "request" }], ["lease-"]), either = prog("9.1.2", [answered("loan-"), any]), neither = prog("9.1.3", [answered("loan-"), answered("debt-")]);
  assert.deepEqual(starts([writer, either, neither], start("9.1.1")), ["9.1.1", "9.1.2"]);
});

test("twenty-one programs that each name their own decisions stay within the limit, and twenty-one that name one kind do not", () => {
  const many = (ids: (_i: number) => string): Program[] => Array.from({ length: 21 }, (_, i) => prog(`9.2.${i + 1}`, [answered(ids(i))]));
  const over = (programs: readonly Program[]): number => controlProblems(asWritten(programs, typeOf), cap).filter((p) => p.includes("AE-2")).length;
  assert.deepEqual([over(many((i) => `kind-${i}-`)), over(many(() => "lease-"))], [0, 1]);
});

test("the values a record holds and its name are asked for together", () => {
  const warranty = reaches(SupportCase, "created", { reason: ["warranty"] }, ["web-"]);
  assert.ok(warranty.kind === "record-state");
  assert.deepEqual([warranty.where, warranty.ids], [{ reason: ["warranty"] }, ["web-"]]);
});

test("a program that also reads the type is not started by another's record, and the check for two writers still looks at it", () => {
  const writer = prog("9.1.1", [{ kind: "request" }], ["lease-"]), reader: Program = { ...prog("9.1.2", [answered("loan-")]), inputs: [{ type: DecisionRecord.id, required: true }] };
  const programs = asWritten([writer, reader], typeOf);
  assert.deepEqual([newRuns(programs)(start("9.1.1")), fanOut(programs)(start("9.1.1"))], [["9.1.1"], ["9.1.1", "9.1.2"]]);
});

test("a program that waits for a change may name values as well, and two that name different values are never started together", () => {
  const unit = (u: string): ProgramTrigger => changed(Metric, ["target"], { where: { unit: [u] } });
  assert.equal(starts([prog("9.1.1", [unit("level")]), prog("9.1.2", [unit("days")]), prog("9.1.3", [changed(Metric, ["target"], { ids: ["paid-"], where: { unit: ["days"] } })])], write(Metric)).length, 2);
});
