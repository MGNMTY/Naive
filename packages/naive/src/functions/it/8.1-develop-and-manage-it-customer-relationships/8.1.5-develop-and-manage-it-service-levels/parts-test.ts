// Which records the work of 8.1.5's activities calls for. Every value is a test value.
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { asSpecified, type Item, type Read } from "../../as-specified.ts";
import { demand, figuresNeeded, linesInTurn, periodAfter, promises, settledPromises } from "./parts.ts";

const rec = (id: string, value: Rec["value"] = {}): Rec => ({ id, value });
/** What an activity reads and the business as code sees it, from the same test records. */
const business = (...all: readonly (readonly [RecordHandle, readonly Rec[]])[]): readonly [Read, Facts] => [
  (r) => all.find(([t]) => t.id === r.id)?.[1] ?? [],
  { today: "2026-03-02", records: new Map(all.map(([t, rs]) => [placeOf(t), rs])), met: new Set(), verdicts: new Map() },
];
const linksTo = (item: Item | undefined, type: RecordHandle): readonly string[] => (item?.from ?? []).filter(([r]) => r.id === type.id).flatMap(([, rs]) => rs.map((r) => r.id));

test("a figure is asked for each service in use, with only what people asked of that service", () => {
  const items = figuresNeeded[1].parts[Requirement.id]!.items(...business(
    [Service, [rec("mail"), rec("shop", { status: "active" }), rec("planned", { status: "proposed" }), rec("ended", { status: "retired" })]], [Goal, [rec("a"), rec("reached", { status: "met" })]],
    [ServiceRequest, [rec("one", { service: "mail" }), rec("two", { service: "shop" }), rec("names-none")]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, ServiceRequest), linksTo(i, Goal)]), [["service-figure-for-mail", ["one"], ["a"]], ["service-figure-for-shop", ["two"], ["a"]]]);
});

test("a promise is drafted for each service of the business's own people that has a need, with its own needs and readings", () => {
  const items = promises[1].parts[ServiceLevel.id]!.items(...business(
    [Service, [rec("mail", { name: "test mail", owner: "test-owner" }), rec("chat"), rec("shop", { kind: "customer-facing" })]],
    [Requirement, [rec("service-figure-for-mail"), rec("of-another-function", { constrains: ["finance"] })]],
    [MetricReading, [rec("of-mail", { source: "test value", entity: "mail" }), rec("of-chat", { source: "test value", entity: "chat" }), rec("no-source", { entity: "mail" })]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Requirement), linksTo(i, MetricReading), i.settled]), [["promise-about-mail", ["service-figure-for-mail"], ["of-mail"], { kind: "internal", name: "test mail", owner: "test-owner" }]]);
});

test("an agreement is sought on promises inside the business, each beside its own service", () => {
  const items = settledPromises[1].parts[ServiceLevel.id]!.items(...business(
    [ServiceLevel, [rec("promise-about-mail", { kind: "internal" }), rec("by-name", { kind: "internal", name: "test chat" }), rec("to-a-customer", { kind: "customer" }), rec("promise-about-gone", { kind: "internal" })]],
    [Service, [rec("mail", { name: "test mail" }), rec("chat", { name: "test chat" })]], [Requirement, [rec("service-figure-for-mail"), rec("names-no-service")]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, Service), linksTo(i, Requirement)]), [["promise-about-mail", ["mail"], ["service-figure-for-mail", "names-no-service"]], ["by-name", ["chat"], ["names-no-service"]]]);
});

test("a forecast is due for each service in use, from the month after its own last count, or from today", () => {
  const items = demand[1].parts[Forecast.id]!.items(...business(
    [Service, [rec("mail", { owner: "test-owner" }), rec("shop"), rec("ended", { status: "retired" })]],
    [MetricReading, [rec("older", { entity: "mail", as_of: "2025-11-30" }), rec("last", { entity: "mail", as_of: "2025-12-31" }), rec("expected", { entity: "mail", as_of: "2026-06-30", scenario: "forecast" })]],
    [ServiceRequest, [rec("one", { service: "mail" })]],
  ));
  assert.deepEqual(items.map((i) => [i.about, linksTo(i, MetricReading), linksTo(i, ServiceRequest), i.settled]), [
    ["demand-for-mail", ["older", "last"], ["one"], { kind: "demand", owner: "test-owner", period_start: "2026-01-01" }], ["demand-for-shop", [], [], { kind: "demand", owner: undefined, period_start: "2026-03-02" }],
  ]);
});

test("each line of a forecast is for the period after the one before it, whatever the model wrote there", () => {
  const [, facts] = business([Service, [rec("mail", { name: "test mail", owner: "test-owner" })]], [MetricReading, [rec("last", { entity: "mail", as_of: "2025-10-31" })]]);
  const make = Object.values(linesInTurn(asSpecified(...demand)).tasks).find((t) => t.kind === "generate")!, line = { period: "test value", measure: "test value", quantity: 1 };
  assert.ok(make.kind === "generate");
  const made = make.finish!(rec("demand-for-mail", { id: "demand-for-mail", kind: "demand", scenario: "test value", period_start: "2020-01-01", period_end: "2026-01-31", granularity: "month", lines: [line, line, line] }), facts, []);
  assert.deepEqual([made.value["period_start"], (made.value["lines"] as readonly { readonly period: string }[]).map((x) => x.period)], ["2025-11-01", ["2025-11", "2025-12", "2026-01"]]);
  assert.deepEqual([0, 1, 2].map((n) => periodAfter("2025-11-01", n, "quarter")), ["2025-Q4", "2026-Q1", "2026-Q2"]);
  assert.deepEqual([0, 1].map((n) => periodAfter("2025-12-28", n, "week")), ["2025-W52", "2026-W01"]);
});
