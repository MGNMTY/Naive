// What the frozen cases of 6.2.1 do not try: a month in the new year, weeks that run over a month's end, more than one
// forecast or person, nothing due, and the runs themselves, one after another.
//   node packages/naive/src/functions/customer-service/6.2-plan-and-manage-customer-service-contacts/6.2.1-plan-and-manage-customer-service-work-force/activities-test.ts

import assert from "node:assert/strict";
import { test } from "node:test";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Timesheet } from "../../../../records/types/timesheet.record.ts";
import { metric, question, roles, timesheet } from "../../silent-activities/given.ts";
import type { Value } from "../../silent-activities/shape.ts";
import { on, runDays } from "../run-for-tests.ts";
import { contactForecast } from "./6.2.1.1-forecast-volume-of-customer-service-contacts/contact-forecast.ts";
import { scheduleWanted } from "./6.2.1.2-schedule-customer-service-workforce/schedule-wanted.ts";
import { timeOnCases } from "./6.2.1.3-track-work-force-utilization/time-on-cases.ts";
import { program } from "./program.ts";

const opened = (day: string, handling_minutes = 60): Value => ({ ...question, id: `test-${day}`, opened: `${day}T09:00:00Z`, handling_minutes });
const worked = (id: string, person: string, ...entries: readonly (readonly [day: string, hours: number, pay_code?: string])[]): Value =>
  ({ ...timesheet, id, person, entries: entries.map(([date, hours, pay_code = "regular"], i) => ({ id: `e${i}`, date, hours, pay_code })) });
const forecast = (id: string, month: string, people: number, more: Value = {}): Value =>
  ({ id, status: "draft", kind: "demand", scenario: "base", period_start: `${month}-01`, period_end: `${month}-28`, granularity: "month", lines: [{ period: month, measure: "people", quantity: people }], ...more });
const share = [Metric, [metric("support-utilization")]] as const;

test("6.2.1.1 in January draws on the last three months of the year before", () => {
  const [r, ...more] = contactForecast(on("2027-01-15", [[SupportCase, ["2026-09-30", "2026-10-01", "2026-11-05", "2026-12-31", "2027-01-02"].map((d) => opened(d))]]));
  assert.equal(more.length, 0);
  assert.deepEqual([r?.id, r?.value["period_start"], r?.value["period_end"]], ["contacts-2027-01", "2027-01-01", "2027-01-31"]);
  assert.deepEqual(r?.value["lines"], [{ period: "2027-01", measure: "contacts", quantity: 1 }, { period: "2027-01", measure: "hours", quantity: 1 }]);
  assert.match(String(r?.value["assumptions"]), /2026-10 had 1 case, 2026-11 had 1 case, 2026-12 had 1 case/);
});

test("6.2.1.1 ends a forecast for February on its last day, in a leap year too", () => {
  assert.equal(contactForecast(on("2028-02-10", [[SupportCase, [opened("2028-01-05")]]]))[0]?.value["period_end"], "2028-02-29");
});

test("6.2.1.1 divides by the hours one person worked, leaves out days off, and takes only the month's days of a week that runs over", () => {
  // Three cases of an hour come to one contact and one hour a month. Two people worked half an hour each in December.
  const cases = [SupportCase, [opened("2026-10-05"), opened("2026-11-05"), opened("2026-12-05")]] as const;
  const people = (sheets: readonly Value[]): unknown => (contactForecast(on("2027-01-04", [cases, [Timesheet, sheets]]))[0]?.value["lines"] as readonly { measure: string; quantity: number }[]).find((l) => l.measure === "people")?.quantity;
  assert.equal(people([worked("one", "ada", ["2026-12-31", 0.5], ["2027-01-01", 9]), worked("two", "ben", ["2026-12-30", 0.5], ["2026-12-29", 8, "sick"])]), 2);
  assert.equal(people([worked("one", "ada", ["2026-12-31", 0.5]), worked("two", "ada", ["2026-12-30", 0.5])]), 1);
  assert.equal(people([{ ...worked("one", "ada", ["2026-12-31", 1]), status: "fulfilled" }]), 1);
  assert.equal(people([worked("one", "ada", ["2027-01-01", 9])]), undefined);
});

test("6.2.1.1 forecasts nothing while only this month has cases", () => {
  assert.deepEqual(contactForecast(on("2026-12-20", [[SupportCase, [opened("2026-12-02")]]])), []);
});

test("6.2.1.2 asks once for each forecast that names people and is not over, and for no other", () => {
  const all = [forecast("jan", "2027-01", 2), forecast("feb", "2027-02", 1), forecast("old", "2026-12", 5), forecast("sales", "2027-02", 4, { kind: "sales" }),
    forecast("units", "2027-02", 4, { lines: [{ period: "2027-02", measure: "units", quantity: 40 }] }), forecast("off", "2027-02", 3, { status: "superseded" })];
  const asked = scheduleWanted(on("2027-01-05", [[Forecast, all], [TeamPlan, [roles]]]));
  assert.deepEqual(asked.map((r) => r.id), ["wants-shift-schedule--forecast--jan", "wants-shift-schedule--forecast--feb"]);
  assert.match(String(asked[0]?.value["about"]), /2 people for 2027-01/);
  assert.match(String(asked[1]?.value["about"]), /1 person for 2027-02/);
});

test("6.2.1.2 names the seats that answer customers wherever they stand in the plan, and says when there is none", () => {
  const seat = (id: string, more: Value = {}): Value => ({ id, occupant: "person", needed_by: "beachhead", status: "filled", ...more });
  const about = (...list: readonly Value[]): string => String(scheduleWanted(on("2027-01-05", [[Forecast, [forecast("jan", "2027-01", 2)]], [TeamPlan, [{ venture: "test-business", roles: list }]]]))[0]?.value["about"]);
  const two = about(seat("founder", { name: "Founder" }), seat("customer-service-representative"), seat("support-lead", { name: "Support lead", status: "open" }));
  assert.match(two, /customer service representative; Support lead, the seat is open/);
  assert.doesNotMatch(two, /Founder/);
  assert.match(about(seat("founder"), seat("customer-service-agent", { occupant: "agent" })), /names no person who answers customers/);
});

test("6.2.1.3 in January reads December, and no reading is due without approved hours in it", () => {
  const cases = [SupportCase, [opened("2026-12-05"), opened("2026-11-05"), opened("2027-01-02")]] as const;
  const [r] = timeOnCases(on("2027-01-09", [cases, [Timesheet, [worked("one", "ada", ["2026-12-10", 3]), worked("two", "ben", ["2026-12-11", 1])]], share]));
  assert.deepEqual([r?.id, r?.value["value"], r?.value["count"], r?.value["period_start"], r?.value["as_of"]], ["support-utilization-2026-12-1", 0.25, 1, "2026-12-01", "2026-12-31"]);
  assert.deepEqual(timeOnCases(on("2027-01-09", [cases, [Timesheet, [worked("one", "ada", ["2026-11-10", 3])]], share])), []);
});

test("6.2.1.3 keeps a correction that goes back to an earlier figure as the newest reading, and never one twice", async () => {
  const hours = (n: number) => [[Timesheet, [worked("one", "ada", ["2026-12-10", n])]]] as const;
  const left = await runDays(program, "6.2.1.3", [
    { day: "2027-01-02", put: [[SupportCase, [opened("2026-12-05")]], share, ...hours(4)] }, { day: "2027-01-03" }, { day: "2027-01-04", put: hours(2) }, { day: "2027-01-05", put: hours(4) }, { day: "2027-01-06" },
  ]);
  assert.deepEqual(left.map((l) => l.outcome), ["done", "done", "done", "done", "done"]);
  assert.deepEqual(left.map((l) => l.of(MetricReading).map((r) => r["value"])), [[0.25], [0.25], [0.25, 0.5], [0.25, 0.5, 0.25], [0.25, 0.5, 0.25]]);
});

test("6.2.1.1 leaves last month's forecast alone, writes the new month's once, and keeps what a person added to a draft", async () => {
  const left = await runDays(program, "6.2.1.1", [
    { day: "2026-12-10", put: [[SupportCase, [opened("2026-11-05")]]] }, { day: "2027-01-02" },
    { day: "2027-01-03", put: [[Forecast, [{ ...forecast("contacts-2027-01", "2027-01", 1), owner: "test-person" }]]] }, { day: "2027-01-04" },
  ]);
  assert.deepEqual(left.map((l) => l.outcome), ["done", "done", "done", "done"]);
  assert.deepEqual(left[3]?.of(Forecast).map((x) => String(x["id"])).toSorted(), ["contacts-2026-12", "contacts-2027-01"]);
  const mine = left[3]?.of(Forecast).find((x) => x["id"] === "contacts-2027-01");
  assert.equal(mine?.["owner"], "test-person");
  assert.deepEqual(mine?.["lines"], [{ period: "2027-01", measure: "contacts", quantity: 0.3 }, { period: "2027-01", measure: "hours", quantity: 0.3 }]);
});

test("6.2.1.2 asks a person to withdraw the request once the only forecast behind it is gone, and waits with a reason while none calls for people", async () => {
  const left = await runDays(program, "6.2.1.2", [
    { day: "2027-01-02", put: [[TeamPlan, [roles]], [Forecast, [forecast("units", "2027-02", 4, { kind: "sales" })]]] },
    { day: "2027-01-03", put: [[Forecast, [forecast("feb", "2027-02", 2)]]] }, { day: "2027-01-04", gone: [[Forecast, "feb"]] },
  ]);
  assert.deepEqual(left.map((l) => [l.outcome, l.of(Request).length]), [["waiting", 0], ["done", 1], ["waiting", 1]]);
  assert.match(left[0]?.why ?? "", /a forecast whose period is not over says how many people it takes/);
  assert.match(left[2]?.waitsOn ?? "", /6\.2\.1\.2\.N3/);
});
