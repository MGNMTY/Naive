// 9.5.1.4: one week in which one person worked past the limit and past the plan, and another fell ill.
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { type Example, type Rec, rec } from "../example.ts";

const HOURS = "Regular, overtime and other hours for each person and day", PLAN = "Hours worked against hours planned", OVER = "How many hours each person worked over the weekly limit";
const says = (hours: unknown, plan: unknown, over: unknown) => ({ leaves: [], says: { [HOURS]: hours, [PLAN]: plan, [OVER]: over } });
type Line = { id: string; date: string; hours: number; pay_code: "regular" | "overtime" | "sick" };
const line = (day: string, hours: number, pay_code: Line["pay_code"]): Line => ({ id: `${day}-${pay_code}`, date: `2026-02-${day}`, hours, pay_code });
const sheet = (person: string, entries: Line[]): Rec => rec(Timesheet, { id: `${person}-2026-02-23`, person, status: "submitted", period_start: "2026-02-23", period_end: "2026-03-01", entries });
const shift = (day: string, person: string | undefined, hours: number) => ({ id: `${person ?? "open"}-${day}`, ...(person ? { person } : {}), starts: `2026-02-${day}T08:00:00Z`, ends: `2026-02-${day}T${String(8 + hours).padStart(2, "0")}:00:00Z` });
const ana = { id: "test-ana", name: "Test Ana", role: "Test joiner", hours_per_week: 40, reports_to: "test-founder" }, ben = { id: "test-ben", name: "Test Ben", role: "Test driver", hours_per_week: 24, reports_to: "test-founder" };
const limit = (text: string) => [{ id: "week", name: "Most hours in one week", text, basis: "Test working time law, section 2" }];
const hours = { "test-ana": { "2026-02-23": { regular: 10 }, "2026-02-24": { regular: 10 }, "2026-02-25": { regular: 10 }, "2026-02-26": { regular: 10, overtime: 4 } }, "test-ben": { "2026-02-23": { regular: 8 }, "2026-02-24": { regular: 8 }, "2026-02-25": { sick: 8 } } };
const plan = { "test-ana": { worked: 44, planned: 40 }, "test-ben": { worked: 16, planned: 24 } }, over = { "test-ana": 4 };
const asItWas = says(hours, plan, over);

export const example: Example = {
  business: [
    sheet("test-ana", [line("23", 10, "regular"), line("24", 10, "regular"), line("25", 10, "regular"), line("26", 10, "regular"), line("26", 4, "overtime")]),
    sheet("test-ben", [line("23", 8, "regular"), line("24", 8, "regular"), line("25", 8, "sick")]),
    rec(Policy, { id: "test-hours", status: "approved", title: "Test working hours policy", topic: "labour", purpose: "Keep weeks to a safe length", scope: "Everyone who works here", owner: "test-founder", rules: [{ id: "rest", text: "Nobody works past the weekly limit without asking" }], limits: limit("40 hours"), effective_from: "2026-01-01", review_date: "2027-01-01" }),
    rec(ShiftSchedule, { id: "test-week-9", status: "approved", name: "Test week of 23 February", starts: "2026-02-23", ends: "2026-03-01", shifts: [...["23", "24", "25", "26"].map((d) => shift(d, "test-ana", 10)), ...["23", "24", "25"].map((d) => shift(d, "test-ben", 8))] }),
    rec(People, { venture: "test-business", mode: "team", people: [ana, ben] }),
  ],
  then: asItWas,
  missing: [
    { input: Timesheet, set: null },
    { input: Policy, set: null, then: says(hours, plan, null) },
    { input: ShiftSchedule, set: null, then: says(hours, null, over) },
    { input: People, set: null },
  ],
  notGoodEnough: [
    { input: Timesheet, set: { entries: [line("23", 26, "regular")] }, when: "a day adds up to more than 24 hours" },
    { input: Policy, set: { limits: [{ id: "week", name: "Most hours in one week" }] }, when: "the rule leaves its number of hours out" },
    { input: ShiftSchedule, set: { shifts: [shift("23", undefined, 8)] }, when: "the shifts name no person", then: says(hours, null, over) },
    { input: People, set: { people: [{ ...ana, reports_to: undefined }, { ...ben, reports_to: undefined }] }, when: "nobody is named above the people who worked", then: asItWas },
  ],
  changed: [
    { input: Timesheet, set: { entries: [line("23", 8, "regular")] }, then: says({ "test-ana": { "2026-02-23": { regular: 8 } }, "test-ben": { "2026-02-23": { regular: 8 } } }, { "test-ana": { worked: 8, planned: 40 }, "test-ben": { worked: 8, planned: 24 } }, {}) },
    { input: Policy, set: { limits: limit("42 hours") }, then: says(hours, plan, { "test-ana": 2 }) },
    { input: Policy, set: { limits: limit("30 hours"), effective_from: "2026-03-02" }, then: says(hours, plan, null) },
    { input: ShiftSchedule, set: { shifts: [shift("23", "test-ana", 8), shift("23", "test-ben", 8)] }, then: says(hours, { "test-ana": { worked: 44, planned: 8 }, "test-ben": { worked: 16, planned: 8 } }, over) },
    { input: People, set: { people: [{ ...ana, reports_to: "test-ben" }, ben] }, then: asItWas },
  ],
  takenBack: [
    { input: Timesheet, set: { status: "cancelled" }, then: says({}, null, {}) },
    { input: Policy, set: { status: "retired" }, then: says(hours, plan, null) },
    { input: ShiftSchedule, set: { status: "retired" }, then: says(hours, null, over) },
    { input: People, set: { people: [ben] }, then: asItWas },
  ],
};
