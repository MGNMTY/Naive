// The one loop check over the three causes together (B15 what one action sets off, condition AE-1; model
// ActionEffects.tla). Build spec union-loop-check, written before the bodies. Version 2 lets the two ordinary shapes of
// EE-490 pass and keeps every other loop refused.
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import type { CauseEdge } from "../engine/action-effects.ts";
import { activity, process, task, unchecked, unwritten, type Program, type ProgramTrigger } from "../engine/program/program.ts";
import { allPrograms } from "../functions/programs.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { routes } from "../records/routes/routes.ts";
import { Bet } from "../records/types/bet.record.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Forecast } from "../records/types/forecast.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { triggerCycles, typeOfPlace, unionCycles, unionProblems } from "./check-programs.ts";

const asked: ProgramTrigger = { kind: "request" };
const monthly: ProgramTrigger = { kind: "schedule", every: "monthly" };
const listens = (type: RecordHandle): ProgramTrigger => ({ kind: "record-state", type, state: "created" });
type Shape = { readonly on?: readonly ProgramTrigger[]; readonly reads?: readonly RecordHandle[]; readonly writes?: readonly RecordHandle[]; readonly person?: boolean };
/** A program that starts on `on` (a request when left out), reads `reads` and writes `writes`; with `person`, one of its tasks asks a person. */
const prog = (id: string, { on = [asked], reads = [], writes = [], person = false }: Shape): Program =>
  process({ id: elementId(id), level: 3 }, {
    activities: {
      [`${id}.N1`]: activity({
        title: "a", entry: unwritten, exit: unchecked,
        tasks: person ? { [`${id}.N1.N1`]: task.person({ title: "sign", reads: [], writes: "signed", asks: { id: "p", text: "Sign?" }, confirm: {} }) } : {},
      }),
    },
    triggers: on,
    inputs: reads.map((r) => ({ type: r.id, required: true })),
    writes,
  });
const path = (cycle: readonly CauseEdge[]): string[] => cycle.map((e) => `${e.from} ${e.cause} ${e.to} ${e.record}`);
const paths = (programs: readonly Program[]): string[][] => unionCycles(programs).map(path);

// The model's three programs. b listens for a's record and misses the forecast c writes; in the cross shape a computed
// from the bet, the other record type c writes.
const A = "9.1.1", B = "9.1.2", C = "9.1.3";
const a = prog(A, { reads: [Bet], writes: [Budget] });
const b = prog(B, { on: [listens(Budget)], reads: [Forecast], writes: [Goal] });
const c = prog(C, { writes: [Forecast, Bet] });
const cross = [`${A} record-state ${B} budget`, `${B} request ${C} forecast`, `${C} stale ${A} bet`];

test("ae-separate: the cross shape holds one edge of each kind, no single-kind check finds it, and the union names each edge's kind back to a", () => {
  assert.deepEqual(triggerCycles([a, b, c]), []);
  assert.deepEqual(paths([a, b, c]), [cross]);
});
test("ae-design: the check fails on the cross shape and prints the path with the kind and the record type of each edge", () => {
  const problems = unionProblems([a, b, c]);
  assert.equal(problems.length, 1);
  assert.ok(problems[0]?.includes(`${A} -(record-state, budget)-> ${B} -(request, forecast)-> ${C} -(stale, bet)-> ${A}`), problems[0]);
});
test("ae-line: with no stale edge back to a there is no loop, though b asks c and c writes what b reads", () => {
  assert.deepEqual(paths([prog(A, { writes: [Budget] }), b, c]), []);
});
test("a loop of record-state edges alone is found, the same loop the trigger cycle check finds", () => {
  const ring = [prog(A, { on: [listens(Forecast)], writes: [Budget] }), prog(B, { on: [listens(Budget)], writes: [Goal] }), prog(C, { on: [listens(Goal)], writes: [Forecast] })];
  assert.deepEqual(triggerCycles(ring), [[A, B, C]]);
  assert.deepEqual(paths(ring), [[`${A} record-state ${B} budget`, `${B} record-state ${C} goal`, `${C} record-state ${A} forecast`]]);
});
test("two programs that read what the other writes loop by request alone and by stale re-run alone, and both are found", () => {
  assert.deepEqual(paths([prog(A, { reads: [Goal], writes: [Budget] }), prog(B, { reads: [Budget], writes: [Goal] })]), [
    [`${A} request ${B} goal`, `${B} request ${A} budget`],
    [`${A} stale ${B} budget`, `${B} stale ${A} goal`],
  ]);
});
test("a loop of two kinds that no single-kind check finds is found: a's write starts b, and b's write makes a stale", () => {
  const two = [prog(A, { reads: [Goal], writes: [Budget] }), prog(B, { on: [listens(Budget)], writes: [Goal] })];
  assert.deepEqual(triggerCycles(two), []);
  assert.deepEqual(paths(two), [[`${A} record-state ${B} budget`, `${B} stale ${A} goal`]]);
});
test("a schedule on the path is a break: a program that starts only on the clock is started by no edge", () => {
  assert.deepEqual(paths([prog(A, { on: [monthly], reads: [Bet], writes: [Budget] }), b, c]), []);
  assert.deepEqual(paths([a, b, prog(C, { on: [monthly], writes: [Forecast, Bet] })]), []);
  assert.deepEqual(paths([a, b, prog(C, { on: [monthly, asked], writes: [Forecast, Bet] })]), [cross]);
});
test("a person step on the path is a break, whichever program of the loop has it", () => {
  assert.deepEqual(paths([prog(A, { reads: [Bet], writes: [Budget], person: true }), b, c]), []);
  assert.deepEqual(paths([a, prog(B, { on: [listens(Budget)], reads: [Forecast], writes: [Goal], person: true }), c]), []);
  assert.deepEqual(paths([a, b, prog(C, { writes: [Forecast, Bet], person: true })]), []);
});
test("one read is no loop by itself: its record is missing and asked for, or computed from and stale, never both", () => {
  assert.deepEqual(paths([prog(A, { reads: [Forecast], writes: [Budget] }), c]), []);
  assert.deepEqual(paths([prog(A, { reads: [Forecast, Goal] }), prog(B, { writes: [Goal] }), c]), []);
  assert.deepEqual(paths([prog(A, { on: [listens(Forecast)], reads: [Forecast] }), c]), []);
});
test("ae-feeds: c feeds a and b one record type and a's write starts b, with no person step or schedule: no loop, because the forecast b asked for was missing, so its write makes a stale on nothing", () => {
  assert.deepEqual(paths([prog(A, { reads: [Forecast], writes: [Budget] }), b, prog(C, { writes: [Forecast] })]), []);
});
test("ae-two: a program that reads two record types from one writer is no loop, whichever it asks for", () => {
  assert.deepEqual(paths([prog(A, { reads: [Forecast, Goal], writes: [Budget] }), prog(C, { writes: [Forecast, Goal] })]), []);
  assert.deepEqual(paths([prog(A, { reads: [Forecast, Goal] }), prog(B, { reads: [Forecast, Goal] }), prog(C, { writes: [Forecast, Goal] })]), [], "two such programs beside each other");
});
test("the answer to a request still starts what listens for it, so a loop through a listener stays refused", () => {
  assert.deepEqual(paths([prog(A, { on: [listens(Forecast)], writes: [Budget] }), b, prog(C, { writes: [Forecast] })]), [
    [`${A} record-state ${B} budget`, `${B} request ${C} forecast`, `${C} record-state ${A} forecast`],
  ]);
});
test("a program's own write is no loop: it reads and listens for what it writes and starts nothing", () => {
  assert.deepEqual(paths([prog(A, { on: [listens(Bet)], reads: [Bet], writes: [Bet] })]), []);
});
test("the programs in another order give the same loops", () => {
  assert.deepEqual(paths([c, b, a]), [cross]);
});
test("the shipped programs have no loop across the three causes", () => {
  const table = routes();
  assert.ok(allPrograms.length > 300, `${allPrograms.length} programs`);
  assert.deepEqual(unionProblems(allPrograms, (place) => typeOfPlace(table, place)), []);
});
