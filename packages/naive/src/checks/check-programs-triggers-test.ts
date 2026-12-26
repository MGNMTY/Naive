// The typed triggers and the static trigger cycle check (B15 run lifecycle 8.3, model TriggerCycle.tla and its three
// configs). Build spec typed-triggers, written before the bodies.
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../core/element-id.ts";
import { activity, process, task, unchecked, unwritten, type Program, type ProgramTrigger } from "../engine/program/program.ts";
import { allPrograms } from "../functions/programs.ts";
import type { RecordHandle } from "../records/record-type.ts";
import { routes } from "../records/routes/routes.ts";
import { Bet } from "../records/types/bet.record.ts";
import { Budget } from "../records/types/budget.record.ts";
import { Forecast } from "../records/types/forecast.record.ts";
import { Goal } from "../records/types/goal.record.ts";
import { Handoff } from "../records/types/handoff.record.ts";
import { triggerCycles, typeOfPlace } from "./check-programs.ts";

const listens = (type: RecordHandle): ProgramTrigger => ({ kind: "record-state", type, state: "created" });
const monthly: ProgramTrigger = { kind: "schedule", every: "monthly" };
/** A program that starts on `triggers` and writes `writes`; with `person`, one of its tasks asks a person. */
const prog = (id: string, triggers: readonly ProgramTrigger[], writes: readonly RecordHandle[], person = false): Program =>
  process({ id: elementId(id), level: 3 }, {
    activities: {
      [`${id}.N1`]: activity({
        title: "a", entry: unwritten, exit: unchecked,
        tasks: person ? { [`${id}.N1.N1`]: task.person({ title: "sign", reads: [], writes: "strategy/goals", asks: { id: "p", text: "Sign?" }, confirm: {} }) } : {},
      }),
    },
    triggers,
    writes,
  });

test("tc-design: a to b to c to a by record-state triggers is a cycle, named from the lowest id", () => {
  const a = prog("9.1.1", [listens(Forecast)], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal]), c = prog("9.1.3", [listens(Goal)], [Forecast]);
  assert.deepEqual(triggerCycles([c, a, b]), [["9.1.1", "9.1.2", "9.1.3"]]);
});
test("tc-acyclic: a to b to c is no cycle", () => {
  const a = prog("9.1.1", [{ kind: "request" }], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal]), c = prog("9.1.3", [listens(Goal)], [Forecast]);
  assert.deepEqual(triggerCycles([a, b, c]), []);
});
test("a loop through a schedule trigger is broken: c starts on the clock, not on what b writes", () => {
  const a = prog("9.1.1", [listens(Forecast)], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal]), c = prog("9.1.3", [monthly], [Forecast]);
  assert.deepEqual(triggerCycles([a, b, c]), []);
});
test("a loop through a person step is broken: b's writes wait on a person, so b starts nothing by itself", () => {
  const a = prog("9.1.1", [listens(Forecast)], [Budget]), b = prog("9.1.2", [listens(Budget)], [Goal], true), c = prog("9.1.3", [listens(Goal)], [Forecast]);
  assert.deepEqual(triggerCycles([a, b, c]), []);
  assert.deepEqual(triggerCycles([a, prog("9.1.2", [listens(Budget)], [Goal]), c]), [["9.1.1", "9.1.2", "9.1.3"]]);
});
test("a self loop is no cycle: a program's own writes do not start it again, and a program on two cycles names both", () => {
  assert.deepEqual(triggerCycles([prog("9.1.1", [listens(Bet)], [Bet])]), []);
  const two = [
    prog("9.1.1", [listens(Forecast)], [Budget]), prog("9.1.2", [listens(Budget)], [Forecast]),
    prog("9.1.3", [listens(Goal)], [Handoff]), prog("9.1.4", [listens(Handoff)], [Goal]), prog("9.1.5", [listens(Budget)], [Bet]),
  ];
  assert.deepEqual(triggerCycles(two), [["9.1.1", "9.1.2"], ["9.1.3", "9.1.4"]]);
});
test("a task's write named by place counts through typeOf, the same as a carried handle", () => {
  const table = routes();
  const a: Program = process({ id: elementId("9.1.1"), level: 3 }, {
    activities: { "9.1.1.N1": activity({ title: "a", entry: unwritten, exit: unchecked, tasks: { "9.1.1.N1.N1": task.code.compute({ title: "w", reads: [], writes: "strategy/bets", compute: () => [] }) } }) },
    triggers: [listens(Goal)],
  });
  const b = prog("9.1.2", [listens(Bet)], [Goal]);
  assert.deepEqual(triggerCycles([a, b], (place) => typeOfPlace(table, place)), [["9.1.1", "9.1.2"]]);
});
/** What each shipped program starts on, by the record type and the state it reaches or the fields that change. A new one is added here on purpose. */
const SHIPPED: Readonly<Record<string, readonly string[]>> = {
  "1.3.2": ["bet registered"],
  "13.3.3": ["handoff failed"],
  "6.2.2": ["support-case created"],
  "9.1.3": ["bill-of-materials [lines, makes, unit_cost, assembly_minutes]", "bill-of-materials approved", "financial-statement approved", "invoice [lines]", "invoice issued", "invoice void", "journal-entry [lines]", "journal-entry issued", "journal-entry void", "ledger-account [account_type, taxonomy_element, cost_driver]", "metric-reading [value]", "metric-reading created", "pay-run completed", "policy [limits]", "policy approved", "price-list [lines]", "price-list approved", "production-order [produced]", "production-order completed", "purchase-order [lines]"],
  "9.1.4": ["journal-entry [lines]", "journal-entry issued", "journal-entry void", "ledger-account [account_type, taxonomy_element, cost_driver]", "metric-reading [value]", "metric-reading created"],
  "9.2.4": ["decision-record [answer]"],
  "9.2.5": ["decision-record [answer]", "support-case created"],
  "9.5.1": ["metric [status, measurement_function, target]", "people [people]", "policy [limits]", "policy approved", "shift-schedule [shifts]", "shift-schedule approved", "timesheet [entries]", "timesheet approved", "timesheet cancelled", "timesheet submitted"],
  "9.6.1": ["interaction created", "invoice issued"],
};
test("the shipped record-state triggers are the ones agreed, and name their record types by handle", async () => {
  const found = allPrograms.flatMap((p) => (p.triggers ?? []).flatMap((t) => t.kind === "record-state" ? [{ id: p.id, type: t.type, on: t.fields ? `[${t.fields.join(", ")}]` : t.state }] : []));
  assert.deepEqual(Object.fromEntries([...new Set(found.map((x) => x.id))].map((id) => [id, found.filter((x) => x.id === id).map((x) => `${x.type.id} ${x.on}`).toSorted()])), SHIPPED);
  for (const { type } of found) {
    const module: object = await import(`../records/types/${type.id}.record.ts`);
    assert.ok(Object.values(module).includes(type), type.id);
  }
});
test("the shipped programs have no trigger cycle", () => {
  const table = routes();
  assert.ok(allPrograms.length > 300, `${allPrograms.length} programs`);
  assert.deepEqual(triggerCycles(allPrograms, (place) => typeOfPlace(table, place)), []);
});
