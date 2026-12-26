// Which records the work of 8.2.5's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { allocation, benefits, figuresTool, measures } from "./parts.ts";

type Placed = readonly (readonly [RecordHandle, readonly Rec[]])[];
const facts = (all: Placed): Facts => ({ today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() });
const readOf = (all: Placed): Read => (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [];
const linksTo = (item: Item, type: RecordHandle): readonly string[] => item.from.filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));
const ids = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });

test("a result is asked for once its day has come, with the project it paid for", () => {
  const promise = (by: string, more = {}): Rec["value"] => ({ outcomes: [{ by, result: "pending", ...more }] });
  const all: Placed = [
    [DecisionRecord, [rec("due", promise("2026-03-01")), rec("later", promise("2026-04-01")), rec("in-a-phase", promise("scale")), rec("hired", { ...promise("2026-03-01"), decides: { record: "policy" } }), rec("answered", promise("2026-04-01", { actual: "test" }))]],
    [Project, [rec("own", { decision: "due", benefits: [{ what: "test", metric: "speed" }] }), rec("other", { decision: "later" }), rec("move", { kind: "move" })]],
    [MetricReading, [rec("read-speed", { metric: "speed", as_of: "2026-02-01" }), rec("read-cost", { metric: "cost", as_of: "2026-02-01" })]],
  ];
  const items = benefits[1].parts[DecisionRecord.id]!.items(readOf(all), facts(all));
  assert.deepEqual(ids(items), ["due", "answered"]);
  assert.deepEqual([linksTo(items[0]!, Project), linksTo(items[0]!, MetricReading)], [["own"], ["read-speed"]]);
});

test("the split is asked for once a quarter, over the IT projects that still stand and the plan in force", () => {
  const all: Placed = [[Project, [rec("shop", { status: "active", kind: "it" }), rec("done", { status: "completed" }), rec("office", { kind: "fit-out" })]], [Budget, [rec("now", { scenario: "base", end: "2026-12" }), rec("past", { scenario: "base", end: "2025-12" }), rec("if", { scenario: "upside", end: "2026-12" })]]];
  const [item, ...more] = allocation[1].parts[DecisionRecord.id]!.items(readOf(all), facts(all));
  assert.equal(more.length, 0);
  assert.deepEqual([item!.about, linksTo(item!, Project), linksTo(item!, Budget)], ["share-of-hours-and-money-2026-q1", ["shop"], ["now"]]);
});

test("a tool is brought in only once a person chose one, and its change goes by the tool's name", () => {
  const change = (value: Rec["value"]): readonly Item[] => { const all: Placed = [[DecisionRecord, [rec("tool-that-shows-the-figures", value)]]]; return figuresTool[1].parts[ChangeRequest.id]!.items(readOf(all), facts(all)); };
  assert.deepEqual([change({}), change({ answer: "as-now" }), change({ answer: "by-hand" })], [[], [], []]);
  assert.equal(change({ answer: "board", candidates: [{ id: "as-now", label: "As now" }, { id: "board", label: "Test board" }] })[0]!.settled!["title"], "Start to watch the systems with: Test board");
});

test("each promise that is due needs its own result, and one whose day has not come needs none", () => {
  const told = { actual: "test", result: "met", recorded_by: "test", recorded_at: "2026-03-02T09:00:00.000Z", evidence: ["test"] };
  const d = (one: object, two: object): Rec => rec("d", { outcomes: [{ id: "one", by: "2026-01-01", ...one }, { id: "two", by: "2026-02-01", ...two }, { id: "later", by: "2027-01-01" }] });
  const all: Placed = [[DecisionRecord, [d(told, {})]]], part = benefits[1].parts[DecisionRecord.id]!, item = part.items(readOf(all), facts(all))[0]!;
  assert.deepEqual([part.said!(d(told, {}), item), part.said!(d(told, told), item)], [false, true]);
});

test("one index and one measure for each figure of a goal for the services, save a figure that is counted already", () => {
  const all: Placed = [
    [Goal, [rec("quick", { kind: "function", measures: [{ id: "wait" }, { id: "down" }] }), rec("grow", { kind: "venture" }), rec("gone", { kind: "function", status: "dropped" })]],
    [Service, [rec("shop", { status: "active" }), rec("old", { status: "retired" })]],
    [Metric, [rec("own-count", { goal: "quick/down" })]],
  ];
  const items = measures[1].parts[Metric.id]!.items(readOf(all), facts(all));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Goal), linksTo(i, Service)]), [["it-service-index", ["quick"], ["shop"]], ["measure-of-quick-wait", ["quick"], ["shop"]]]);
});
