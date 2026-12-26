// 9.1.5.6: packing parcels took 20 hours in February, at 30 for an hour. Cleaning took 4 and nobody counts it.
// The words on the timesheet match the kind of work the metric names.
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PayRun } from "../../../../records/types/pay-run.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { type Example, type Rec, rec } from "../example.ts";

const COST = "What each kind of work cost", PIECE = "The cost of one piece of work, and how many are done in an hour", COMPARES = "How each compares with its target and with earlier periods";
const usd = (value: number) => ({ value, currency: "USD" });
const count = (month: string, last: string, value: number): Rec => rec(MetricReading, { id: `test-parcels-${month}`, metric: "test-parcels-packed", entity: "test-packing", value, count: 20, period_start: `${month}-01`, as_of: last, scenario: "actual", definition_version: "2026-01-01" });
const hours = (packing: number, named = true) => [{ id: "one", date: "2026-02-10", hours: packing, ...(named ? { task: "test-packing" } : {}) }, { id: "two", date: "2026-02-11", hours: 4, ...(named ? { task: "test-cleaning" } : {}) }];
const pay = (gross: number, paid?: number) => [{ person: "test-worker", ...(paid ? { hours: paid } : {}), gross: usd(gross), net: usd(gross), items: [{ kind: "employer-tax" as const, description: "Test employer tax", amount: usd(400) }] }];
const business: readonly Rec[] = [
  rec(Metric, {
    id: "test-parcels-packed", status: "active", name: "Test parcels packed", entity: "test-packing", information_need: "How much packing gets done", kind: "base", attribute: "parcels", unit: "parcels",
    measurement_function: "Count the parcels that left packed", target: { value: 120, direction: "up" }, decision_criteria: "Look at the packing table when it falls short", owner: "test-founder", min_count: 10, defined_on: "2026-01-01",
  }),
  count("2026-01", "2026-01-31", 80), count("2026-02", "2026-02-28", 100),
  rec(Timesheet, { id: "test-hours", person: "test-worker", status: "approved", period_start: "2026-02-01", period_end: "2026-02-28", entries: hours(20) }),
  rec(PayRun, { id: "test-february-pay", status: "completed", period_start: "2026-02-01", period_end: "2026-02-28", pay_date: "2026-02-28", currency: "USD", lines: pay(4400, 160) }),
];
const cost = (packing: number, cleaning: number) => ({ "test-packing": packing, "test-cleaning": cleaning }), piece = (one: number | null, per_hour: number) => ({ "test-packing": { cost: one, per_hour } });
const against = (value: number, target: number, earlier: number | null) => ({ "test-parcels-packed": { value, target, met: target >= 0, earlier } });
const says = (c: unknown, p: unknown, a: unknown) => ({ leaves: [], says: { [COST]: c, [PIECE]: p, [COMPARES]: a } });
const now = against(100, -20, 20), hoursOnly = says(null, piece(null, 5), now);

export const example: Example = {
  business,
  then: says(cost(600, 120), piece(6, 5), now),
  missing: [{ input: Metric, set: null }, { input: MetricReading, set: null }, { input: Timesheet, set: null }, { input: PayRun, set: null, then: hoursOnly }],
  notGoodEnough: [
    { input: Metric, set: { target: undefined }, when: "the metric has no target" },
    { input: MetricReading, set: { count: 2 }, when: "the figure rests on fewer looks than the metric asks for", then: says(cost(600, 120), piece(6, 5), against(100, -20, null)) },
    { input: Timesheet, set: { entries: hours(20, false) }, when: "the hours do not say what work they were for" },
    { input: PayRun, set: { lines: pay(4400) }, when: "the pay gives no hours", then: hoursOnly },
  ],
  changed: [
    { input: Metric, set: { target: { value: 90, direction: "up" } }, then: says(cost(600, 120), piece(6, 5), against(100, 10, 20)) },
    { input: MetricReading, set: { value: 50 }, then: says(cost(600, 120), piece(12, 2.5), against(50, -70, 0)) },
    { input: Timesheet, set: { entries: hours(40) }, then: says(cost(1200, 120), piece(12, 2.5), now) },
    { input: PayRun, set: { lines: pay(6000, 160) }, then: says(cost(800, 160), piece(8, 5), now) },
  ],
  takenBack: [
    { input: Metric, set: { status: "retired" }, then: says(cost(600, 120), {}, {}) },
    { input: MetricReading, set: null },
    { input: Timesheet, set: { status: "rejected" }, then: says({}, {}, now) },
    { input: PayRun, set: { status: "cancelled" }, then: hoursOnly },
  ],
};
