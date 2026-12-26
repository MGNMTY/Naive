// 9.5.1.5: how much of two people's week went to paid work, one of them ill for a day and one on half a week.
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { type Example, type Rec, rec } from "../example.ts";

const COULD = "Hours each person could have worked, after leave, sickness and holidays", RATE = "The share of the hours each person could have worked that went to paid work", FAR = "How far each rate is from the target";
const says = (could: unknown, rate: unknown, far: unknown) => ({ leaves: [], says: { [COULD]: could, [RATE]: rate, [FAR]: far } });
const line = (day: string, hours: number, pay_code: "regular" | "sick", billable?: boolean) => ({ id: `d${day}-${hours}`, date: `2026-02-${day}`, hours, pay_code, ...(billable === undefined ? {} : { billable }), ...(billable ? { customer: "test-buyer" } : {}) });
const sheet = (person: string, entries: ReturnType<typeof line>[]): Rec => rec(Timesheet, { id: `${person}-2026-02-23`, person, status: "approved", period_start: "2026-02-23", period_end: "2026-03-01", entries });
const ana = { id: "test-ana", name: "Test Ana", role: "Test joiner", hours_per_week: 40 }, ben = { id: "test-ben", name: "Test Ben", role: "Test driver", hours_per_week: 20 };
const could = { "test-ana": 32, "test-ben": 20 }, rate = { "test-ana": 0.75, "test-ben": 0.5 };

export const example: Example = {
  business: [
    sheet("test-ana", [line("23", 12, "regular", true), line("24", 12, "regular", true), line("25", 8, "regular", false), line("26", 8, "sick")]),
    sheet("test-ben", [line("23", 10, "regular", true), line("24", 10, "regular", false)]),
    rec(Metric, {
      id: "test-paid-share", status: "active", name: "Test share of paid work", information_need: "Whether enough of the time worked is paid for", kind: "derived", attribute: "paid share of time", unit: "share",
      measurement_function: "Hours a customer pays for, over the weekly hours less leave, sickness and holidays", target: { value: 0.625, direction: "up" }, bands: { warning: 0.5, breach: 0.25 }, defined_on: "2026-01-01",
    }),
    rec(People, { venture: "test-business", mode: "team", people: [ana, ben] }),
  ],
  then: says(could, rate, { "test-ana": 0.125, "test-ben": -0.125 }),
  missing: [{ input: Timesheet, set: null }, { input: Metric, set: null }, { input: People, set: null }],
  notGoodEnough: [
    { input: Timesheet, set: { entries: [line("23", 10, "regular")] }, when: "a line of work does not say whether it is billable" },
    { input: Metric, set: { target: undefined }, when: "there is a rule and no target", then: says(could, rate, null) },
    { input: People, set: { people: [{ ...ana, hours_per_week: undefined }, { ...ben, hours_per_week: undefined }] }, when: "nobody's weekly hours are written" },
  ],
  changed: [
    { input: Timesheet, set: { entries: [line("23", 10, "regular", true), line("24", 5, "regular", false)] }, then: says({ "test-ana": 40, "test-ben": 20 }, { "test-ana": 0.25, "test-ben": 0.5 }, { "test-ana": -0.375, "test-ben": -0.125 }) },
    { input: Metric, set: { target: { value: 0.5, direction: "up" } }, then: says(could, rate, { "test-ana": 0.25, "test-ben": 0 }) },
    { input: People, set: { people: [{ ...ana, hours_per_week: 56 }, ben] }, then: says({ "test-ana": 48, "test-ben": 20 }, { "test-ana": 0.5, "test-ben": 0.5 }, { "test-ana": -0.125, "test-ben": -0.125 }) },
  ],
  takenBack: [
    { input: Timesheet, set: { status: "cancelled" }, then: says({}, {}, {}) },
    { input: Metric, set: { status: "retired" } },
    { input: People, set: { people: [ben] }, then: says({ "test-ben": 20 }, { "test-ben": 0.5 }, { "test-ben": -0.125 }) },
  ],
};
