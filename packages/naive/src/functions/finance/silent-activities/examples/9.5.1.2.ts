// 9.5.1.2: one person sends in a week of hours, on a customer's job and on a project of the business, and it is approved.
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ShiftSchedule } from "../../../../records/types/shift-schedule.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { type Example, type Rec, type Result, rec } from "../example.ts";

const NO_HOURS = "Shifts that were planned but have no hours recorded, so the person can be asked";
type Line = { id: string; date: string; hours: number; pay_code: "regular"; task: string; customer?: string; billable?: boolean };
const job: Line = { id: "mon-1", date: "2026-02-23", hours: 7.5, pay_code: "regular", task: "Fitting for Test shop counter" }, shelves: Line = { id: "tue-1", date: "2026-02-24", hours: 7, pay_code: "regular", task: "Test store room" };
type Stands = { status: "submitted" | "approved"; entries: Line[]; schedule?: string; total_hours?: number; approver?: string; approved_on?: string };
const sheet = (stands: Stands): Rec => rec(Timesheet, { id: "test-ana-2026-02-23", person: "test-ana", period_start: "2026-02-23", period_end: "2026-03-01", ...stands });
const approved = { status: "approved" as const, entries: [{ ...job, customer: "test-shop", billable: true }, shelves], schedule: "test-week-9", total_hours: 14.5, approver: "test-founder", approved_on: "2026-03-02" };
const shift = (day: string, person?: string) => ({ id: `shift-${day}`, ...(person ? { person } : {}), starts: `2026-02-${day}T08:00:00Z`, ends: `2026-02-${day}T16:00:00Z` });
const founder = { id: "test-founder", name: "Test Founder", role: "Test founder", reports_to: null }, ana = { id: "test-ana", name: "Test Ana", role: "Test joiner", reports_to: "test-founder" };
const missed = { "test-ana": ["2026-02-25"] };
const leaves = (stands: Stands, shifts: unknown = missed): Result => ({ leaves: [sheet(stands)], says: { [NO_HOURS]: shifts } });
const stood = (shifts: unknown = missed): Result => ({ leaves: [], says: { [NO_HOURS]: shifts } });
const first = leaves(approved), noCustomer = leaves({ ...approved, entries: [job, shelves] }), noPlan = leaves({ ...approved, schedule: undefined }, null);

export const example: Example = {
  business: [
    sheet({ status: "submitted", entries: [job, shelves] }),
    rec(People, { venture: "test-business", mode: "team", people: [founder, ana] }),
    rec(ServiceEngagement, { id: "test-counter", client: "test-shop", title: "Test shop counter", status: "active", price_model: "time-and-materials", deliverables: [{ id: "counter", description: "A test counter", acceptance: "It stands level", status: "in-progress" }] }),
    rec(Project, { id: "test-store-room", status: "active", name: "Test store room", purpose: "Shelves for the test stock", sponsor: "test-founder" }),
    rec(ShiftSchedule, { id: "test-week-9", status: "approved", name: "Test week of 23 February", starts: "2026-02-23", ends: "2026-03-01", shifts: ["23", "24", "25"].map((d) => shift(d, "test-ana")) }),
  ],
  then: first,
  missing: [
    { input: Timesheet, set: null }, { input: People, set: null }, { input: ServiceEngagement, set: null, then: noCustomer },
    { input: Project, set: null, then: first }, { input: ShiftSchedule, set: null, then: noPlan },
  ],
  notGoodEnough: [
    { input: Timesheet, set: { entries: [{ ...job, hours: 26 }] }, when: "a day adds up to more than 24 hours" },
    { input: People, set: { people: [founder, { ...ana, reports_to: undefined }] }, when: "nobody is named to approve this person's hours" },
    { input: ServiceEngagement, set: { price_model: undefined }, when: "the job does not say how it is priced", then: leaves({ ...approved, entries: [{ ...job, customer: "test-shop" }, shelves] }) },
    { input: Project, set: { status: undefined }, when: "the project does not say where it stands", then: first },
    { input: ShiftSchedule, set: { shifts: [shift("25")] }, when: "the shifts name no person", then: leaves(approved, null) },
  ],
  changed: [
    { input: Timesheet, set: { entries: [job, shelves, { ...shelves, id: "wed-1", date: "2026-02-25" }] }, then: stood({}) },
    { input: People, set: { people: [founder, { ...ana, reports_to: "test-ben" }] }, then: stood() },
    { input: ServiceEngagement, set: { client: "test-market" }, then: stood() },
    { input: Project, set: { name: "Test stock room" }, then: stood() },
    { input: ShiftSchedule, set: { shifts: [shift("26", "test-ana")] }, then: stood({ "test-ana": ["2026-02-26"] }) },
  ],
  takenBack: [
    { input: Timesheet, set: { status: "cancelled" } },
    { input: People, set: { people: [founder] }, then: first },
    { input: ServiceEngagement, set: { status: "cancelled" }, then: first },
    { input: Project, set: { status: "cancelled" }, then: first },
    { input: ShiftSchedule, set: { status: "retired" }, then: noPlan },
  ],
};
