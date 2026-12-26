// Which records the work of 8.2.1's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { digitalStrategy } from "./parts.ts";

type Placed = readonly (readonly [RecordHandle, readonly Rec[]])[];
const facts = (all: Placed): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Placed): Read => (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [];
const linksTo = (item: Item, type: RecordHandle): readonly string[] => item.from.filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));
const ids = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

const goals = [rec("want"), rec("gone", { status: "dropped" })];
const work = [rec("bills", { name: "Test bills" }), rec("help", { name: "Test help" }), rec("ended", { name: "Test ended", status: "retired" })];
const plansAfter = (answer: string | undefined): readonly Item[] => {
  const all: Placed = [[Goal, goals], [Process, work], [DecisionRecord, [rec("digital-strategy", answer === undefined ? {} : { answer })]]];
  return digitalStrategy[1].parts[StrategicInitiative.id]!.items(readOf(all), facts(all));
};

test("the strategy is asked about once, on goals and work that still stand, and again once it was withdrawn", () => {
  const all: Placed = [[Goal, goals], [Process, work]], part = digitalStrategy[1].parts[DecisionRecord.id]!, [item, ...more] = part.items(readOf(all), facts(all));
  assert.equal(more.length, 0);
  assert.deepEqual([item!.about, linksTo(item!, Goal), linksTo(item!, Process)], ["digital-strategy", ["want"], ["bills", "help"]]);
  const withdrawn: Placed = [...all, [DecisionRecord, [rec("digital-strategy", { status: "withdrawn" })]]];
  assert.deepEqual(ids(part.items(readOf(withdrawn), facts(withdrawn))), ["digital-strategy-2"]);
});

test("each area the founder put first gets a plan of its own, and none that was left out", () => {
  const items = plansAfter("First test bills. Left out: test help");
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Process)]), [["digital-bills", ["bills"]]]);
  assert.deepEqual(plansAfter(undefined), []);
});
