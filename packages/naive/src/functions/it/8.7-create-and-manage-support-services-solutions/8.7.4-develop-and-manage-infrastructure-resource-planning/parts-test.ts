// Which records the work of 8.7.4's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import type { Item, Read } from "../../as-specified.ts";
import { directions, licenses, limits, replacements } from "./parts.ts";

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

test("each part of what the systems run on gets one direction, with its own systems, once a goal is in force", () => {
  const items = (goal: string): readonly Item[] => directions[1].parts[DecisionRecord.id]!.items(readOf({ [Goal.id]: [rec("grow", { status: goal })], [ConfigurationItem.id]: [rec("laptop", { kind: "device" }), rec("server", { kind: "environment" }), rec("library", { kind: "dependency" }), rec("gone", { kind: "network", status: "retired" })] }), f);
  assert.deepEqual(items("active").map((i) => [i.about, linksTo(i, ConfigurationItem.id)]), [["direction-for-hosting", ["server"]], ["direction-for-network", []], ["direction-for-devices", ["laptop"]]]);
  assert.deepEqual(items("proposed"), []);
  assert.deepEqual(directions[1].parts[DecisionRecord.id]!.yes!(rec("direction-for-hosting", { outcomes: [{ id: "one", projected: "test value" }] }), f, "test-person"), { status: "decided", outcomes: [{ id: "one", projected: "test value", by: "2027-03-02" }] });
});

const soon = "2026-10-01", device = (id: string, value: Rec["value"] = {}): Rec => rec(id, { kind: "device", ...value });
const planned = (systems: readonly Rec[], more: Readonly<Record<string, readonly Rec[]>> = {}, on: Facts = f): readonly Item[] => replacements[1].parts[ChangeRequest.id]!.items(readOf({ [ConfigurationItem.id]: systems, ...more }), on);

test("what software runs on is replaced when its fixes end, its life is over or growth goes past it, and software is not", () => {
  const items = planned([
    device("ends", { support_ends: soon }), device("later", { support_ends: "2028-10-01" }), rec("app", { kind: "application", support_ends: soon }), device("leaving", { support_ends: soon, planned_retirement: { on: "2026-09-01" } }),
    device("old", { fixed_asset: "asset-old" }), device("young", { fixed_asset: "asset-young" }), device("unsaid"), rec("line", { kind: "network", capacity_limit: { value: 10, unit: "seats" } }),
  ], { [FixedAsset.id]: [rec("asset-old", { acquired: "2020-01-01" }), rec("asset-young", { acquired: "2026-01-01", useful_life_months: 36 })], [Requirement.id]: [rec("carry-seats-in-use"), rec("carry-visits"), rec("a-need")] });
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, FixedAsset.id), linksTo(i, Requirement.id)]), [["replace-ends", [], ["a-need"]], ["replace-old", ["asset-old"], ["a-need"]], ["replace-line", [], ["carry-seats-in-use", "a-need"]]]);
});

test("while the direction is open only what can't wait is planned, and what somebody said stays is not", () => {
  const systems = [device("now", { support_ends: "2026-04-01" }), device("ends", { support_ends: soon })], on = (id: string, value: Rec["value"] = {}): Rec => rec(id, { decides: { record: "configuration-item" }, ...value });
  const about$ = (...decisions: readonly Rec[]): readonly string[] => about(planned(systems, { [DecisionRecord.id]: decisions }));
  assert.deepEqual(about$(on("direction-for-devices")), ["replace-now"]);
  assert.deepEqual(about$(on("direction-for-devices", { answer: "rent" }), on("direction-for-network")), ["replace-now", "replace-ends"]);
  assert.deepEqual(about$(on("future-of-system-now", { answer: "Keep it" })), ["replace-ends"]);
  assert.deepEqual(linksTo(planned(systems, { [DecisionRecord.id]: [on("direction-for-devices"), on("direction-for-network"), on("future-of-system-ends"), rec("another")] })[0]!, DecisionRecord.id), ["direction-for-devices"]);
});

test("a plan whose reason is gone is opened again while it is a draft, and one in somebody's hands is left alone", () => {
  const on = (status: string): Facts => ({ ...f, records: new Map([[placeOf(ChangeRequest), [rec("replace-mail", { status }), rec("another-change", { status })]]]) });
  assert.deepEqual(planned([device("mail", { status: "retired" })], {}, on("draft")).map((i) => [i.about, linksTo(i, ConfigurationItem.id)]), [["replace-mail", ["mail"]]]);
  assert.deepEqual(planned([device("mail", { support_ends: soon })], {}, on("approved")), []);
});
