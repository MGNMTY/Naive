// 9.5.1.3: leave taken and leave left for two people, one of them on half a week, so a day is worth different hours.
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { type Example, type Rec, rec } from "../example.ts";

const TAKEN = "Paid and unpaid leave each person took in the period, by kind", LEFT = "How many days of paid leave each person has left";
const says = (taken: unknown, left: unknown) => ({ leaves: [], says: { [TAKEN]: taken, [LEFT]: left } });
type Line = { id: string; date: string; hours: number; pay_code?: "regular" | "leave" | "sick" | "unpaid" };
const line = (id: string, date: string, hours: number, pay_code?: Line["pay_code"]): Line => ({ id, date, hours, ...(pay_code ? { pay_code } : {}) });
const sheet = (person: string, entries: Line[]): Rec => rec(Timesheet, { id: `${person}-2026-02-09`, person, status: "approved", period_start: "2026-02-09", period_end: "2026-02-15", entries });
const ana = { id: "test-ana", name: "Test Ana", role: "Test joiner", hours_per_week: 40 }, ben = { id: "test-ben", name: "Test Ben", role: "Test driver", hours_per_week: 20 };
const rules = (text: string) => [{ id: "paid-leave", name: "Paid leave in a year", text, basis: "Test leave law, section 4" }];
const taken = { "test-ana": { leave: 16, sick: 8 }, "test-ben": { leave: 4, unpaid: 4 } };

export const example: Example = {
  business: [
    sheet("test-ana", [line("mon", "2026-02-09", 8, "leave"), line("tue", "2026-02-10", 8, "leave"), line("wed", "2026-02-11", 8, "sick"), line("thu", "2026-02-12", 8, "regular")]),
    sheet("test-ben", [line("mon", "2026-02-09", 4, "leave"), line("tue", "2026-02-10", 4, "unpaid"), line("wed", "2026-02-11", 4, "regular")]),
    rec(Policy, { id: "test-leave", status: "approved", title: "Test leave policy", topic: "labour", purpose: "Say how much leave people have", scope: "Everyone who works here", owner: "test-founder", rules: [{ id: "ask-first", text: "Ask before taking leave" }], limits: rules("20 days a year"), effective_from: "2026-01-01", review_date: "2027-01-01" }),
    rec(People, { venture: "test-business", mode: "team", people: [ana, ben] }),
  ],
  then: says(taken, { "test-ana": 18, "test-ben": 19 }),
  missing: [{ input: Timesheet, set: null }, { input: Policy, set: null, then: says(taken, null) }, { input: People, set: null }],
  notGoodEnough: [
    { input: Timesheet, set: { entries: [line("mon", "2026-02-09", 8)] }, when: "a line does not say what kind of hours it holds" },
    { input: Policy, set: { limits: [{ id: "paid-leave", name: "Paid leave in a year" }] }, when: "the leave rule gives no number of days" },
    { input: People, set: { people: [{ ...ana, hours_per_week: undefined }, { ...ben, hours_per_week: undefined }] }, when: "nobody's weekly hours are written", then: says(taken, null) },
  ],
  changed: [
    { input: Timesheet, set: { entries: [line("mon", "2026-02-09", 8, "leave")] }, then: says({ "test-ana": { leave: 8 }, "test-ben": { leave: 8 } }, { "test-ana": 19, "test-ben": 18 }) },
    { input: Policy, set: { limits: rules("25 days a year") }, then: says(taken, { "test-ana": 23, "test-ben": 24 }) },
    { input: People, set: { people: [{ ...ana, hours_per_week: 20 }, ben] }, then: says(taken, { "test-ana": 16, "test-ben": 19 }) },
  ],
  takenBack: [
    { input: Timesheet, set: { status: "cancelled" }, then: says({}, null) },
    { input: Policy, set: { status: "retired" }, then: says(taken, null) },
    { input: People, set: { people: [ben] }, then: says(taken, { "test-ben": 19 }) },
  ],
};
