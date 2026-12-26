// What a listed write and a trigger's fields mean to the controls over the programs (B15 what one action sets off,
// conditions AE-1 and AE-3). A type a program only lists in `writes`, with no task that writes it yet, names no record
// and no field. So it does not clash with a program that names its records, and it sets off no trigger that waits for a
// field, until a task writes it. Everything the controls refused where a task writes is refused still.
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { fanOut, unorderedWriters } from "../engine/action-controls.ts";
import { create, modify, placeOf, type Act } from "../engine/program/acts.ts";
import { activity, changed, process, task, unchecked, unwritten, type Program, type ProgramTrigger } from "../engine/program/program.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { asWritten, triggerCycles, unionCycles } from "./check-programs.ts";

const A = "9.1.1", B = "9.1.2", C = "9.1.3";
const typeOf = (place: string): string => place === placeOf(Goal) ? Goal.id : place === placeOf(Budget) ? Budget.id : place;
type Shape = {
  readonly on?: readonly ProgramTrigger[]; readonly reads?: readonly RecordHandle[];
  /** The types it only lists. */
  readonly lists?: readonly RecordHandle[];
  /** One compute task for each act. */
  readonly acts?: readonly Act[];
  /** A generate task with no act, which writes whole records of this type. */
  readonly whole?: RecordHandle;
  /** A question to a person about a budget it creates, whose yes also writes by each of these acts. */
  readonly puts?: readonly Act[];
};
const prog = (id: string, { on = [{ kind: "request" }], reads = [], lists = [], acts = [], whole, puts }: Shape): Program =>
  process({ id: elementId(id), level: 3 }, {
    activities: { [`${id}.N1`]: activity({ title: "a", entry: unwritten, exit: unchecked, tasks: {
      ...Object.fromEntries(acts.map((act, i) => [`${id}.N1.N${i + 1}`, task.code.compute({ title: "write", act, reads: [], compute: () => [] })])),
      ...(whole ? { [`${id}.N1.N9`]: task.worker.generate({ title: "draft", reads: [], writes: placeOf(whole), schema: whole.schema, prompt: { id: "g", text: "Draft" } }) } : {}),
      ...(puts ? { [`${id}.N1.N8`]: task.person({ title: "ask", act: create(Budget), reads: [], asks: { id: "q", text: "Yes?" }, confirm: { status: "approved" }, puts: puts.map((act) => ({ act, records: () => [] })) }) } : {}),
    } }) },
    triggers: on,
    inputs: reads.map((r) => ({ type: r.id, required: true })),
    writes: lists,
  });
const listens = (type: RecordHandle): ProgramTrigger => ({ kind: "record-state", type, state: "created" });
/** The pairs with no order when a write of a budget starts both programs. */
const races = (b: Shape, c: Shape): string[] => {
  const programs = asWritten([prog(A, { lists: [Budget] }), prog(B, { on: [listens(Budget)], ...b }), prog(C, { on: [listens(Budget)], ...c })], typeOf);
  return unorderedWriters(programs, fanOut(programs)({ kind: "start", program: A })).map((r) => `${r.writers.join(" ")} ${r.record}`);
};
const pair = [`${B} ${C} goal`];
const named: Act = modify(Goal, ["status"], { ids: ["pay-"] });

test("a program that names its records does not clash with one that only lists the type", () => {
  assert.deepEqual(races({ acts: [named] }, { lists: [Goal] }), []);
  assert.deepEqual(races({ lists: [Goal] }, { acts: [named] }), [], "whichever comes first");
});
test("the listed write clashes as soon as a task writes it: a whole record, a change that names no record, or a name inside the other's", () => {
  assert.deepEqual(races({ acts: [named] }, { lists: [Goal], whole: Goal }), pair);
  assert.deepEqual(races({ acts: [named] }, { whole: Goal }), pair, "listed or not");
  assert.deepEqual(races({ acts: [named] }, { acts: [modify(Goal, ["status"])] }), pair);
  assert.deepEqual(races({ acts: [named] }, { acts: [modify(Goal, ["status"], { ids: ["pay-late-"] })] }), pair);
  assert.deepEqual(races({ acts: [named] }, { lists: [Goal], acts: [modify(Goal, ["status"], { ids: ["recall-"] })] }), pair, "a type listed beside a task is still the whole record");
});
test("two programs whose tasks write one record type still clash", () => {
  assert.deepEqual(races({ whole: Goal }, { whole: Goal }), pair);
  assert.deepEqual(races({ acts: [modify(Goal, ["status"])] }, { acts: [modify(Goal, ["status"])] }), pair);
});
test("a listed write still clashes with a program that does not name its records, and with another listed one", () => {
  assert.deepEqual(races({ lists: [Goal] }, { whole: Goal }), pair);
  assert.deepEqual(races({ lists: [Goal] }, { acts: [create(Goal)] }), pair);
  assert.deepEqual(races({ lists: [Goal] }, { lists: [Goal] }), pair);
});

test("a record that a person's yes also writes is read by its own act, not by the act of the record they were asked about", () => {
  assert.deepEqual(races({ acts: [named] }, { puts: [create(Goal, "id", { ids: ["go-live-"] })] }), [], "its own names keep it apart");
  assert.deepEqual(races({ acts: [named] }, { puts: [modify(Goal, ["status"], { ids: ["pay-late-"] })] }), pair, "a name inside the other's");
  assert.deepEqual(races({ acts: [create(Goal)] }, { puts: [modify(Goal, ["status"])] }), pair, "the budget is created, the goal is changed");
  assert.deepEqual(races({ acts: [modify(Goal, ["status"])] }, { puts: [modify(Goal, ["owner"])] }), [], "each changes a field of its own");
  assert.deepEqual(races({ acts: [modify(Goal, ["status"])] }, { puts: [modify(Goal, ["owner"]), modify(Goal, ["status"])] }), pair, "every act on the record counts");
});

/** Whether a and b start each other: b listens for any new budget and writes a goal by `write`, and a listens as `on` says and lists a budget. */
const loops = (on: readonly ProgramTrigger[], write: Shape, reads: readonly RecordHandle[] = []): { readonly trigger: number; readonly union: number } => {
  const programs = [prog(A, { on, reads, lists: [Budget] }), prog(B, { on: [listens(Budget)], ...write })];
  return { trigger: triggerCycles(programs, typeOf).length, union: unionCycles(programs, typeOf).length };
};
const found = { trigger: 1, union: 1 }, none = { trigger: 0, union: 0 };

test("a trigger that waits for a field is set off by no task that leaves the field alone, as when it runs (engine/due.ts)", () => {
  assert.deepEqual(loops([changed(Goal, ["statement"])], { acts: [modify(Goal, ["status"])] }), none);
  assert.deepEqual(loops([changed(Goal, ["statement"])], { acts: [modify(Goal, ["status"])] }, [Goal]), none, "and it is not started for having read the record either: it says what wakes it");
  assert.deepEqual(loops([changed(Goal, ["statement"])], { acts: [create(Goal)] }), none, "a new record changes no field");
  assert.deepEqual(loops([changed(Goal, ["statement"])], { lists: [Goal] }), none, "a listed write names no field");
});
test("two programs that really start each other are still refused", () => {
  assert.deepEqual(loops([changed(Goal, ["statement"])], { acts: [modify(Goal, ["status", "statement"])] }), found, "the task changes the field");
  assert.deepEqual(loops([changed(Goal, ["statement"])], { acts: [create(Goal), modify(Goal, ["statement"])] }), found, "one of two tasks does");
  assert.deepEqual(loops([changed(Goal, ["statement"])], { whole: Goal }), found, "a task with no act may change any field");
  assert.deepEqual(loops([changed(Goal, ["statement"])], { lists: [Goal], whole: Goal }), found, "the listed write gained a task");
  assert.deepEqual(loops([changed(Goal, ["statement"])], { lists: [Goal], acts: [modify(Goal, ["status"])] }), found, "a type listed beside a task is still the whole record");
});
test("a trigger that names no field is set off by any write, a listed one too", () => {
  assert.deepEqual(loops([listens(Goal)], { acts: [modify(Goal, ["status"])] }), found);
  assert.deepEqual(loops([listens(Goal)], { lists: [Goal] }), found);
  assert.deepEqual(loops([changed(Goal, ["statement"]), listens(Goal)], { lists: [Goal] }), found, "one trigger that names no field is enough");
});
test("a program that only reads a type, and says no field that wakes it, still runs again on every write of it", () => {
  const at = (write: Shape) => unionCycles([prog(A, { reads: [Goal], lists: [Budget] }), prog(B, { on: [listens(Budget)], ...write })], typeOf).length;
  assert.equal(at({ acts: [modify(Goal, ["status"])] }), 1);
  assert.equal(at({ lists: [Goal] }), 1);
});
test("a write from outside the programs may change any field, so it still starts the program", () => {
  const starts = fanOut(asWritten([prog(A, { on: [changed(Goal, ["statement"])] })], typeOf));
  assert.deepEqual(starts({ kind: "write", record: Goal.id }), [A]);
});
