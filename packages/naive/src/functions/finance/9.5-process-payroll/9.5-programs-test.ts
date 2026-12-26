// The rules of 9.5 on businesses that are not the worked examples: two jobs with nearly one name, somebody who has left,
// a week split over two sheets, two registrations in two currencies, a payment that came back, and no records at all.
// Every figure expected here was worked out by hand.
//   node packages/naive/src/functions/finance/9.5-process-payroll/9.5-programs-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { factsOf, money, policyOf, saidBy, waitsFor } from "../records-for-tests.ts";
import { rec } from "../silent-activities/example.ts";
import { completed, hoursToWatch, leaveLeft, leaveTaken, overTheLimit, paidShares, rateOf, sheetsToApprove, targetShare, yearSoFar } from "./9.5.1-report-time/hours.ts";
import { program as time } from "./9.5.1-report-time/program.ts";
import { program as taxes } from "./9.5.3-manage-and-process-payroll-taxes/program.ts";
import { monthByMonth, peoplePaid, returnWanted, returnsDue, statements, stillOwed } from "./9.5.3-manage-and-process-payroll-taxes/returns.ts";
import { followed, planToMake, yearWithNoPlan } from "./9.5.3-manage-and-process-payroll-taxes/tax-plan.ts";

const usd = money("USD"), gbp = money("GBP");
const people = rec(People, { venture: "moss-paint", mode: "team", people: [{ id: "lee", name: "Lee Moss", role: "Founder", reports_to: null, hours_per_week: 40 }, { id: "kim", name: "Kim Vale", role: "Painter", reports_to: "lee", hours_per_week: 20 }] });
type Line = Timesheet["entries"][number];
const line = (date: string, hours: number, more: Partial<Line> = { pay_code: "regular" }): Line => ({ id: `${date}-${hours}`.replace(".", "-"), date, hours, ...more });
const sheet = (person: string, start: string, end: string, status: NonNullable<Timesheet["status"]>, entries: Line[]) => rec(Timesheet, { id: `${person}-${start}`, person, status, period_start: start, period_end: end, entries });

test("a sheet is completed from the job it names, and one poor sheet holds up only itself", () => {
  const job = (id: string, title: string, client: string, price_model: "time-and-materials" | "fixed") => rec(ServiceEngagement, { id, title, client, price_model, status: "active", deliverables: [{ id: "d", description: "Paint", acceptance: "It is dry", status: "in-progress" }] });
  const f = factsOf("2026-03-16", people, job("a", "Paint", "bo", "time-and-materials"), job("b", "Paint hall", "acme", "fixed"),
    sheet("kim", "2026-03-09", "2026-03-15", "submitted", [line("2026-03-09", 8, { pay_code: "regular", task: "Paint hall at Acme" }), line("2026-03-10", 6.25, { pay_code: "regular", task: "Paint" })]),
    sheet("lee", "2026-03-09", "2026-03-15", "submitted", [line("2026-03-10", 13), line("2026-03-10", 12)]), sheet("zed", "2026-03-09", "2026-03-15", "submitted", [line("2026-03-09", 4)]));
  const { ready, waits } = sheetsToApprove(f), [kim, zed] = ready.map((s) => completed(f, s));
  assert.deepEqual(waits, ["the timesheet lee-2026-03-09 has more than 24 hours on 2026-03-10"]);
  assert.deepEqual(kim?.entries.map((e) => [e.customer, e.billable]), [["acme", false], ["bo", true]], "the longer job name wins, and a fixed price is not billed by the hour");
  assert.equal(kim?.total_hours, 14.25);
  assert.equal(zed?.approver, "lee", "somebody who left is approved by the one who reports to nobody");
});

test("leave counts this year only, and a day is a fifth of the hours a person works in a week", () => {
  const f = factsOf("2026-03-16", people, rec(Policy, policyOf("leave", "labour", [{ id: "sick", name: "Paid sick leave in a year", text: "10 days" }, { id: "leave", name: "Paid leave in a year", text: "5 weeks" }])),
    sheet("kim", "2025-12-29", "2026-01-04", "approved", [line("2025-12-30", 8, { pay_code: "leave" }), line("2026-01-02", 8, { pay_code: "leave" })]), sheet("zed", "2026-02-02", "2026-02-08", "approved", [line("2026-02-02", 3, { pay_code: "unpaid" })]));
  const { ready } = yearSoFar(f);
  assert.deepEqual(leaveTaken(ready), { kim: { leave: 8 }, zed: { unpaid: 3 } });
  assert.deepEqual(leaveLeft(f, ready), { kim: 23 }, "25 days less 8 hours at 4 hours a day, and nothing is guessed for somebody whose hours are not known");
});

test("a week that falls on two sheets is judged whole, and a rejected sheet counts for nothing", () => {
  const f = factsOf("2026-03-16", people, rec(Policy, policyOf("work", "labour", [{ id: "week", name: "Most hours in one week", text: "48 hours" }])),
    sheet("kim", "2026-03-09", "2026-03-11", "draft", ["09", "10", "11"].map((d) => line(`2026-03-${d}`, 10))), sheet("kim", "2026-03-12", "2026-03-15", "submitted", [line("2026-03-12", 12), line("2026-03-13", 13)]), sheet("lee", "2026-03-09", "2026-03-15", "rejected", [line("2026-03-09", 60)]));
  assert.deepEqual(overTheLimit(f, hoursToWatch(f).ready), { kim: 7 });
});

test("a target written in percent is read as a share, and work that does not say whether it is billable waits", () => {
  const share: Metric = { id: "paid", status: "active", name: "Utilization", information_need: "Whether time is paid for", kind: "derived", attribute: "paid time", unit: "percent", measurement_function: "Paid hours over hours available", target: { value: 60, direction: "up" }, defined_on: "2026-01-01" };
  const f = factsOf("2026-03-16", people, rec(Metric, share), sheet("kim", "2026-03-09", "2026-03-15", "approved", [line("2026-03-09", 9, { pay_code: "regular", billable: true }), line("2026-03-10", 2, { pay_code: "regular", billable: false })]), sheet("lee", "2026-03-09", "2026-03-15", "approved", [line("2026-03-09", 9)]));
  const { ready, waits } = paidShares(f);
  assert.deepEqual(ready.map((s) => [s.person, rateOf(s)]), [["kim", 0.45]]);
  assert.match(waits.join(), /timesheet of lee does not say whether it is billable/);
  assert.equal(targetShare(share), 0.6);
});

const reg = (id: string, more: Partial<TaxRegistration>) => rec(TaxRegistration, { id, status: "active", tax_scheme: "payroll", jurisdiction: id, authority: `Office of ${id}`, company_id: `${id}-1`, registration_name: "Moss Paint", ...more });
type Pay = PayRun["lines"][number];
const pay = (person: string, gross: number, cur: typeof usd, tax: number, own: number, registration: string, extra: NonNullable<Pay["items"]> = []): Pay => ({
  person, gross: cur(gross), net: cur(gross - tax), items: [{ kind: "earning", code: "salary", description: "Salary", amount: cur(gross), taxable_for: ["income-tax"] }, { kind: "deduction", code: "income-tax", description: "Income tax held back", amount: cur(tax), tax_registration: registration }, { kind: "employer-tax", description: "Employer tax", amount: cur(own), tax_registration: registration }, ...extra],
});
const run = (id: string, day: string, currency: string, lines: Pay[], more: Partial<PayRun> = {}) => rec(PayRun, { id, status: "completed", period_start: `${day.slice(0, 7)}-01`, period_end: day, pay_date: day, currency, lines, ...more });

test("each registration has its own return, in its own currency and for its own period", () => {
  const paid = (id: string, value: number, end: string, returned?: string) => rec(Payment, { id, direction: "outgoing", kind: "payment", status: "fulfilled", method: "transfer", counterparty: "Office of us", amount: usd(value), value_date: end, tax_period: { tax_registration: "us", period_start: "2026-01-01", period_end: end }, ...(returned ? { returned: { on: returned, reason: "Wrong account" } } : {}) });
  const f = factsOf("2026-04-10", reg("us", { filing_frequency: "quarterly", next_due: "2026-04-30" }), reg("uk", { filing_frequency: "monthly", next_due: "2026-04-22", registered_on: "2026-03-01" }), reg("ie", { filing_frequency: "on-event" }),
    run("us-01", "2026-01-31", "USD", [pay("kim", 1000, usd, 100, 76.5, "us")]), run("us-03", "2026-03-31", "USD", [pay("kim", 1000, usd, 100, 76.5, "us"), pay("lee", 500, usd, 50, 38.25, "us")]), run("uk-03", "2026-03-31", "GBP", [pay("ada", 100, gbp, 30, 13.8, "uk")]),
    paid("first", 176.5, "2026-01-31"), paid("came-back", 264.75, "2026-03-31", "2026-04-08"));
  const { ready: [us, uk, ...others], waits } = returnsDue(f);
  assert.ok(us && uk && !others.length);
  assert.deepEqual(waits, ["the tax registration ie has no period that is over yet"]);
  assert.deepEqual([peoplePaid(us), stillOwed(f, us), monthByMonth(f, us)], [2, 264.75, { "2026-01": 176.5, "2026-03": 264.75 }], "the payment that came back is owed again");
  assert.deepEqual([peoplePaid(uk), stillOwed(f, uk), uk.period.start], [1, 43.8, "2026-03-01"]);
  assert.match(String(returnWanted(f, us).about), /2026-01-01 to 2026-03-31 .* by 2026-04-30\. The tax for the period is 441\.25 USD\.$/);
  assert.equal(returnWanted(f, uk).subject, "uk 2026-03");
});

test("a statement adds the year up, and a benefit in kind is reported beside the pay", () => {
  const car = { kind: "earning" as const, code: "car", description: "Company car", amount: usd(200), non_cash: true, taxable_for: ["income-tax"] as ["income-tax"] };
  const f = factsOf("2026-01-20", run("a", "2025-11-30", "USD", [pay("kim", 1000, usd, 100, 0, "us", [car])]), run("b", "2025-12-31", "USD", [pay("kim", 1000.1, usd, 100.2, 0, "us")]), run("this-year", "2026-01-15", "USD", [pay("kim", 9000, usd, 900, 0, "us")]));
  assert.deepEqual(statements(f), { kim: { counts: { "income-tax": 2200.1 }, held: { "income-tax": 200.2 }, reported: { car: 200 } } });
});

test("pay above the wage base saves nothing, and a second currency is left out of a saving in the first", () => {
  const f = factsOf("2026-03-02", reg("old-age", { rate_percent: 10 }), reg("jobless", { rate_percent: 6, wage_base: { amount: usd(7000), year: 2026 } }), rec(Policy, policyOf("benefits", "labour", [{ id: "transit", name: "Transit passes, for each person in a year", amount: usd(1200) }])),
    ...["01", "02"].map((m) => run(`run-${m}`, m === "01" ? "2026-01-31" : "2026-02-28", "USD", [{ person: "kim", gross: usd(1000), net: usd(800) }], { employer_tax_total: usd(160) })));
  assert.deepEqual(yearWithNoPlan(f), { "old-age": 1200, jobless: 420 }, "12000 a year at 10 percent, and only 7000 of it at 6 percent");
  assert.equal(planToMake(f)[0]?.settled.outcomes?.[0]?.projected, "120 USD less employer payroll tax");
});

test("a figure a person recorded on a plan is theirs, and ours beside it is worked out", () => {
  const plan: DecisionRecord = { id: "payroll-tax-plan-2026", question: "Which savings?", status: "decided", answer: "Both", outcomes: [
    { id: "transit", projected: "120 USD less employer payroll tax", by: "2026-12-31" }, { id: "credit", projected: "50 USD", measure: "The credit claimed on form 8974", by: "2026-12-31", actual: "50 USD", result: "met", recorded_by: "lee", recorded_at: "2026-02-01T00:00:00Z" },
  ] };
  const pass = { kind: "earning" as const, code: "transit", description: "Transit pass", amount: usd(100) }, f = factsOf("2026-03-02", rec(DecisionRecord, plan), rec(Policy, policyOf("benefits", "labour", [{ id: "transit", name: "Transit passes", amount: usd(1200) }])),
    run("run-01", "2026-01-31", "USD", [{ person: "kim", gross: usd(1100), net: usd(900), items: [{ kind: "earning", code: "salary", description: "Salary", amount: usd(1000) }, pass] }], { employer_tax_total: usd(100) }));
  const [transit, credit] = followed(f, plan).outcomes ?? [];
  assert.deepEqual([transit?.actual, transit?.result, transit?.evidence], ["10 USD", "pending", ["pay-run/run-01"]]);
  assert.deepEqual(credit, plan.outcomes?.[1]);
});

test("with no records at all every activity says what it waits for, and works out nothing", () => {
  const f = factsOf("2026-03-02");
  for (const [p, id] of [[time, "9.5.1.2"], [time, "9.5.1.3"], [time, "9.5.1.4"], [time, "9.5.1.5"], [taxes, "9.5.3.1"], [taxes, "9.5.3.2"], [taxes, "9.5.3.4"], [taxes, "9.5.3.5"]] as const) assert.match(waitsFor(p, id, f), /there is no|no \w/, `${id} has to say what is lacking`);
  assert.doesNotMatch(saidBy(taxes, "9.5.3.5", f).why, /: [{[\d]/);
});
