// Which records the work of 8.7.4's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { licenses, limits } from "./parts.ts";

const f: Facts = { today: "2026-03-02", records: new Map(), met: new Set(), verdicts: new Map() };
const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
const readOf = (all: Readonly<Record<string, readonly Rec[]>>): Read => (r) => all[r.id] ?? [];
const about = (items: readonly Item[]): readonly string[] => items.map((i) => i.about);
const linksTo = (item: Item | undefined, type: string): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type).flatMap(([, rs]) => rs.map((r) => r.id));

const systems = [rec("mail", { capacity_limit: { value: 10, unit: "seats" } }), rec("disk", { capacity_limit: { value: 500, unit: "GB" } }), rec("unknown"), rec("gone", { status: "retired", capacity_limit: { value: 1, unit: "seats" } })];
const growth = [rec("plan", { lines: [{ period: "2026-06", measure: "Seats in use", quantity: 25 }, { period: "2026-06", measure: "GB", quantity: 100 }, { period: "2026-06", measure: "visits", quantity: 9000 }, { period: "2026-06", measure: "seats" }] })];

test("each system in use whose limit is known gets one measure, held to that limit", () => {
  const items = limits[1].parts[Metric.id]!.items(readOf({ [ConfigurationItem.id]: systems }), f);
  assert.deepEqual(about(items), ["use-of-mail", "use-of-disk"]);
  assert.deepEqual([items[0]?.settled?.["target"], linksTo(items[0], ConfigurationItem.id)], [{ value: 10, direction: "down" }, ["mail"]]);
});

test("a need is written only for a load that goes past every system that carries it, and only once there is a goal", () => {
  const needs = (over: Readonly<Record<string, readonly Rec[]>>): readonly Item[] => limits[1].parts[Requirement.id]!.items(readOf({ [ConfigurationItem.id]: systems, [Forecast.id]: growth, [Goal.id]: [rec("grow")], ...over }), f);
  assert.deepEqual(about(needs({})), ["carry-seats-in-use"]);
  assert.deepEqual([linksTo(needs({})[0], ConfigurationItem.id), linksTo(needs({})[0], Goal.id)], [["mail"], ["grow"]]);
  assert.deepEqual(needs({ [ConfigurationItem.id]: [...systems, rec("bigger", { capacity_limit: { value: 40, unit: "seats" } })] }), []);
  assert.deepEqual(needs({ [Goal.id]: [rec("over", { status: "dropped" })] }), []);
});

test("licenses are counted for the newest budget, from the last reading of each measure", () => {
  const read = readOf({
    [Budget.id]: [rec("old", { scenario: "base", start: "2025-01", end: "2025-12" }), rec("low", { scenario: "downside", start: "2026-01", end: "2026-12" }), rec("base", { scenario: "base", start: "2026-01", end: "2026-12" })],
    [MetricReading.id]: [rec("jan", { metric: "seats", as_of: "2026-01-31" }), rec("feb", { metric: "seats", as_of: "2026-02-28" }), rec("hoped", { metric: "seats", as_of: "2026-12-31", scenario: "forecast" })],
  });
  const [item] = licenses[1].parts[Forecast.id]!.items(read, f);
  assert.deepEqual([item?.about, item?.settled?.["period_start"], item?.settled?.["period_end"]], ["licenses-for-base", "2026-01-01", "2026-12-31"]);
  assert.deepEqual([linksTo(item, Budget.id), linksTo(item, MetricReading.id)], [["base"], ["feb"]]);
  assert.deepEqual(about(licenses[1].parts[Budget.id]!.items(read, f)), ["licenses-in-base"]);
});
