// The limit on how many runs one action starts counts the new runs, and not every program that reads what was written
// (EE-607): a program starts when a record it listens for is written, or when a record it makes is asked for. A run that
// waits for a record goes on when it is written, so the check for two writers of one record still looks at every reader.
//   node packages/naive/src/checks/check-programs-real-starts-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { runPromise } from "../core/effect/run.ts";
import { controlProblems, controlsOf, newRuns, readFanOut, type FanOutSetting } from "../engine/action-controls.ts";
import type { Action } from "../engine/action-effects.ts";
import { due, type DueProgram, type WorkflowRun } from "../engine/due.ts";
import { activity, process, task, unchecked, unwritten, type Program } from "../engine/program/program.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { Bet } from "../records/types/bet.record.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Forecast } from "../records/types/forecast.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { asWritten, unionProblems } from "./check-programs.ts";

const prog = (id: string, o: { readonly listens?: readonly RecordHandle[], readonly reads?: readonly RecordHandle[], readonly writes?: readonly RecordHandle[], readonly drafts?: RecordHandle }): Program =>
  process({ id: elementId(id), level: 3 }, {
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: o.drafts ? { [`${id}.N1.N1`]: task.worker.generate({ title: "draft", reads: [], writes: o.drafts.id, schema: o.drafts.schema, prompt: { id: "g", text: "Draft" } }) } : {} }) },
    triggers: o.listens ? o.listens.map((type) => ({ kind: "record-state", type, state: "created" })) : [{ kind: "request" }],
    inputs: (o.reads ?? []).map((r) => ({ type: r.id, required: true })),
    writes: o.writes ?? [],
  });
const start = (program: string): Action => ({ kind: "start", program });
const write = (type: RecordHandle): Action => ({ kind: "write", record: type.id });
const starts = (programs: readonly Program[], action: Action): readonly string[] => newRuns(asWritten(programs))(action);
const cap: FanOutSetting = { says: "", cap: 20, exceptions: [] };
const A = "9.1.1", B = "9.1.2", C = "9.1.3";
const many = (o: Parameters<typeof prog>[1]): Program[] => Array.from({ length: 21 }, (_, i) => prog(`9.2.${i + 1}`, o));

test("a program that only reads a record is not started when the record is written, by a program or from outside", () => {
  const set = [prog(A, { writes: [Budget] }), prog(B, { reads: [Budget], writes: [Forecast] }), prog(C, { listens: [Forecast] })];
  assert.deepEqual(starts(set, start(A)), [A]);
  assert.deepEqual(starts(set, write(Budget)), []);
  assert.deepEqual(starts(set, start(B)), [A, B, C], "it asks for the budget it misses, and its own write starts what listens");
});

test("a program that listens for a record it also reads is started, once", () => {
  const set = [prog(A, { writes: [Budget] }), prog(B, { listens: [Budget], reads: [Budget] })];
  assert.deepEqual(starts(set, start(A)), [A, B]);
  assert.deepEqual(starts(set, write(Budget)), [A, B], "which records exist is the store's, so a read always counts as asking its writer too");
});

test("twenty-one readers of one record pass the limit of 20, and twenty-one listeners do not", () => {
  const over = (programs: readonly Program[]): string[] => controlProblems(asWritten(programs), cap).filter((p) => p.includes("AE-2"));
  assert.deepEqual(over([prog(A, { writes: [Budget] }), ...many({ reads: [Budget] })]), []);
  const found = over([prog(A, { writes: [Budget] }), ...many({ listens: [Budget] })]);
  assert.equal(found.length, 2, "starting the writer and writing the record");
  assert.ok(found[0]?.includes("22 runs"), found[0]);
});

test("two readers that wait for one missing record are both due the moment it is written, though neither listens for it", () => {
  const reader = (id: string): DueProgram => ({ key: `f/${id}`, function: "f", title: id, triggers: [{ kind: "request" }] });
  const waits = (id: string): WorkflowRun => ({ workflow: `f/${id}`, at: "2026-06-01T01:00:00.000Z", started: "2026-06-01T00:00:00.000Z", outcome: "incomplete", by: "f-agent", run: id, waits_for: ["finance/budget"] });
  const states = (written: Parameters<typeof due>[2]): string[] => due([reader(B), reader(C)], [waits(B), waits(C)], written, "2026-06-03T00:00:00.000Z").map((e) => e.status);
  assert.deepEqual(states([]), ["waiting", "waiting"]);
  assert.deepEqual(states([{ route: "finance/budget", at: "2026-06-02T00:00:00.000Z" }]), ["due", "due"]);
});

test("so two readers of one written record that both write another are still refused, and the limit counts neither", () => {
  const programs = asWritten([prog(A, { writes: [Budget] }), prog(B, { reads: [Budget], drafts: Goal }), prog(C, { reads: [Budget], drafts: Goal })]);
  const { fan_out, unordered } = controlsOf(programs, cap, start(A));
  assert.deepEqual([fan_out.programs, unordered], [[A], [{ record: "goal", writers: [B, C] }]]);
  assert.ok(controlProblems(programs, cap).some((p) => p.includes(B) && p.includes(C) && p.includes("AE-3")));
});

test("the loop check still follows every reader, so a way round through one is still refused", () => {
  const set = [prog(A, { listens: [Forecast], writes: [Budget] }), prog(B, { reads: [Budget, Bet], writes: [Forecast] })];
  assert.ok(unionProblems(set).length > 0, "a writes what b reads, and b's write starts a");
});

test("the limit itself stays 20, with nothing let past it", async () => {
  const setting = await runPromise(readFanOut());
  assert.deepEqual([setting.cap, setting.exceptions], [20, []]);
});
