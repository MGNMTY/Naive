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
import { alignment, digitalStrategy, stillAligned } from "./parts.ts";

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

test("work is tied to the goal it names while both stand, and is whole only once every stage has its proof", () => {
  const all: Placed = [[Goal, goals], [StrategicInitiative, [rec("shop", { serves: ["want"] }), rec("lost", { serves: ["gone"] }), rec("over", { serves: ["want"], status: "dropped" })]]], part = alignment[1].parts[StrategicInitiative.id]!;
  const items = part.items(readOf(all), facts(all));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Goal)]), [["shop", ["want"]]]);
  const stages = (...proofs: readonly object[]): boolean => part.written!(rec("shop", { milestones: proofs }), items[0]!);
  assert.deepEqual([stages({ evidence_route: "test" }, {}), stages({ evidence_route: "test" }, { evidence_route: "test" })], [false, true]);
});

test("a question is due for work that missed a stage or lost its goal, and for no other", () => {
  const work$ = (id: string, status: string, goal: string): Rec => rec(id, { owner: "test", serves: [goal], milestones: [{ status }] });
  const all: Placed = [[Goal, goals], [StrategicInitiative, [work$("late", "missed", "want"), work$("adrift", "reached", "gone"), work$("fine", "reached", "want")]]];
  assert.deepEqual(ids(stillAligned[1].parts[DecisionRecord.id]!.items(readOf(all), facts(all))), ["still-worth-doing-late", "still-worth-doing-adrift"]);
});

test("work changes only after an answer that calls for it, and is left alone once it shows the answer", () => {
  const part = stillAligned[1].parts[StrategicInitiative.id]!, note = "When this was asked, the work was for: want.";
  const after = (answer: string | undefined, now: Rec["value"] = {}): readonly [Item | undefined, Rec] => {
    const work$ = rec("late", { owner: "test", status: "active", serves: ["want"], updated: "2026-03-02", milestones: [{ status: "missed" }], ...now });
    const all: Placed = [[Goal, goals], [StrategicInitiative, [work$]], [DecisionRecord, [rec("still-worth-doing-late", { note, ...(answer === undefined ? {} : { answer, provenance: { approved_at: "2026-03-02T09:00:00.000Z" } }) })]]];
    return [part.items(readOf(all), facts(all))[0], work$];
  };
  assert.deepEqual([after(undefined)[0], after("leave")[0], after("change the work")[0], after("another goal: more", { serves: ["more"] })[0]], [undefined, undefined, undefined, undefined]);
  const [turned, asWas] = after("another goal: more"), [ended, stopped] = after("stop", { status: "dropped" });
  assert.deepEqual([part.said!(asWas, turned!), part.said!(stopped, ended!)], [false, true]);
});
