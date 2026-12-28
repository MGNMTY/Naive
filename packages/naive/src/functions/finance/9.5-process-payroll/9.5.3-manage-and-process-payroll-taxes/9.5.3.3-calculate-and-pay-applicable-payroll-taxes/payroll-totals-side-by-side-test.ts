// Two payroll totals held side by side tell nobody's pay (EE-697): one opens to everybody only when nobody's pay changed, or
// that of three people or more, since each total already open. Every total ever shown counts, also one that is shut again,
// and each part of a total is held to the rule by itself.
//   node packages/naive/src/functions/finance/9.5-process-payroll/9.5.3-manage-and-process-payroll-taxes/9.5.3.3-calculate-and-pay-applicable-payroll-taxes/payroll-totals-side-by-side-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeOf } from "../../../../../engine/program/acts.ts";
import type { Facts } from "../../../../../engine/program/program.ts";
import { rec, type Rec } from "../../../../../engine/program/what-an-activity-writes.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { PayrollTotal } from "../../../../../records/types/payroll-total.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";
import { factsOf, money, policyOf, runs, withRequests } from "../../../records-for-tests.ts";
import { asRecord } from "../../../records-of-a-run.ts";
import { program } from "../program.ts";
import { canBeAsked, followed, planToMake, savingsNotSaid } from "../tax-plan.ts";
import { changedOf, newOf, totalsOwed } from "./payroll-totals.ts";

type Line = PayRun["lines"][number];
const usd = money("USD");
const line = (person: string, gross: number, more: { readonly under?: string; readonly hours?: number; readonly transit?: number } = {}): Line => ({
  person, gross: usd(gross), net: usd(gross * 0.9), ...(more.hours ? { hours: more.hours } : {}), items: [
    { kind: "earning", code: "salary", description: "Salary", amount: usd(gross), taxable_for: ["income-tax"] }, ...(more.transit ? [{ kind: "earning" as const, code: "transit", description: "Transit pass", amount: usd(more.transit), taxable_for: [] }] : []),
    { kind: "deduction", code: "income-tax", description: "Income tax held back", amount: usd(gross * 0.1), tax_registration: more.under ?? "us" }, { kind: "employer-tax", description: "Employer tax", amount: usd(gross * 0.05), tax_registration: more.under ?? "us" },
  ],
});
const run = (month: string, lines: Line[], status: PayRun["status"] = "completed", id = `run-${month}`): Rec => rec(PayRun, { id, status: status ?? "completed", period_start: `${month}-01`, period_end: `${month}-28`, pay_date: `${month}-28`, currency: "USD", lines, employer_tax_total: usd(lines.reduce((n, l) => n + l.gross.value * 0.05, 0)) });
const reg = (id: string): Rec => rec(TaxRegistration, { id, status: "active", tax_scheme: "payroll", jurisdiction: id, authority: `Office of ${id}`, company_id: `${id}-1`, registration_name: "Test Paint", filing_frequency: "quarterly", next_due: "2026-04-30", rate_percent: 5 });
const passes = rec(Policy, policyOf("benefits", "labour", [{ id: "transit", name: "Transit passes, for each person in a year", amount: usd(1200) }]));
const three = [line("ann", 1000), line("bo", 2000), line("cy", 3000)];
const totalsIn = (...made: Rec[]) => new Map(newOf(totalsOwed(factsOf("2026-04-10", ...made))).map((r) => [r.id, asRecord(PayrollTotal, r.value)!]));
const shown = (...made: Rec[]) => Object.fromEntries([...totalsIn(...made)].map(([id, t]) => [id, t.shown_to]));

/** What stands after the pay runs of a business were added up on a day, given what stood before. */
const addUp = (day: string, stood: readonly Rec[], ...made: Rec[]): readonly Rec[] => {
  const owed = totalsOwed(factsOf(day, ...made, ...stood)), now = [...newOf(owed), ...changedOf(owed)].map((r) => rec(PayrollTotal, asRecord(PayrollTotal, r.value)!));
  return [...stood.filter((s) => !now.some((n) => n.id === s.id)), ...now];
};
const totalIn = (stood: readonly Rec[], id: string): PayrollTotal => asRecord(PayrollTotal, stood.find((r) => r.id === id)!.value)!;
const january = run("2026-01", three);
const raised = (n: number): Line[] => three.map((l, i) => (i < n ? line(l.person, l.gross.value + 100 * (i + 1)) : l));

test("two totals everybody may see never differ by the pay of one or two people", () => {
  const february = (lines: Line[]) => shown(reg("us"), january, run("2026-02", lines))["2026-02-usd"];
  assert.equal(february(three), "everyone", "nobody's pay changed");
  assert.deepEqual([1, 2, 3].map((n) => february(raised(n))), ["named-for-pay", "named-for-pay", "everyone"], "raises");
  const joined = [line("di", 4000), line("ed", 5000), line("flo", 6000)], six = run("2026-01", [...three, ...joined]);
  assert.deepEqual([1, 2, 3].map((n) => february([...three, ...joined.slice(0, n)])), ["named-for-pay", "named-for-pay", "everyone"], "people who joined");
  assert.deepEqual([1, 2, 3].map((n) => shown(reg("us"), six, run("2026-02", [...three, ...joined.slice(n)]))["2026-02-usd"]), ["named-for-pay", "named-for-pay", "everyone"], "people who left");
  assert.equal(february([line("ann", 1100), line("bo", 2000), line("cy", 3000), line("di", 4000), line("ed", 5000)]), "everyone", "a raise and two who joined are three");
});

test("a total is held against every one already open, not only the last", () => {
  const months = { "2026-01": three, "2026-02": raised(1), "2026-03": raised(2), "2026-04": raised(3), "2026-05": three };
  const all = shown(reg("us"), ...Object.entries(months).map(([m, lines]) => run(m, lines)));
  assert.deepEqual(Object.keys(months).map((m) => all[`${m}-usd`]), ["everyone", "named-for-pay", "named-for-pay", "everyone", "everyone"], "March differs from February by one, and from January by two");
});

test("a quarter and a year are open only when every month in them is, because the closed one could be worked out", () => {
  assert.deepEqual(shown(reg("us"), january, run("2026-02", raised(1)), run("2026-04", three)), { "2026-01-usd": "everyone", "2026-02-usd": "named-for-pay", "2026-04-usd": "everyone", "2026-q1-usd": "named-for-pay", "2026-q2-usd": "everyone", "2026-usd": "named-for-pay" });
});

test("a month already shown is not shown again once one more pay run says what one person got, and stays shut", () => {
  const first = addUp("2026-02-01", [], reg("us"), january), bonus = run("2026-01", [line("ann", 500)], "completed", "extra"), then = addUp("2026-02-05", first, reg("us"), january, bonus);
  assert.deepEqual([totalIn(first, "2026-01-usd").shown_to, totalIn(then, "2026-01-usd").shown_to, totalIn(then, "2026-01-usd").gross], ["everyone", "named-for-pay", 6500]);
  assert.deepEqual(addUp("2026-02-06", then, reg("us"), january, bonus), then, "nothing more to write");
  const next = addUp("2026-03-01", then, reg("us"), january, bonus, run("2026-02", raised(1)));
  assert.equal(totalIn(next, "2026-02-usd").shown_to, "named-for-pay", "February is still held against the January everybody saw");
  const everyone = addUp("2026-02-05", first, reg("us"), january, run("2026-01", three, "completed", "extra"));
  assert.equal(totalIn(everyone, "2026-01-usd").shown_to, "everyone", "a second pay day for all three tells nobody's pay");
});

test("a total whose pay run is gone still counts as one everybody saw", () => {
  const first = addUp("2026-02-01", [], reg("us"), january), undone = addUp("2026-02-03", first, reg("us"), run("2026-01", three, "cancelled"));
  assert.deepEqual([totalIn(undone, "2026-01-usd").people, totalIn(undone, "2026-01-usd").shown_to], [0, "named-for-pay"]);
  assert.equal(totalIn(addUp("2026-03-01", undone, reg("us"), run("2026-01", three, "cancelled"), run("2026-02", raised(1))), "2026-02-usd").shown_to, "named-for-pay");
  assert.equal(totalIn(addUp("2026-03-01", undone, reg("us"), run("2026-02", raised(3))), "2026-02-usd").shown_to, "named-for-pay", "what cannot be compared any more is not taken for safe");
});

test("a total never names the pay runs it was shown with, because a name can tell who was paid", () => {
  const extra = run("2026-01", three, "completed", "bonus-for-ann");
  assert.doesNotMatch(JSON.stringify([...totalsIn(reg("us"), january, extra).values()]), /bonus-for-ann|run-2026-01/);
});

test("each part of a total is held to the same rule by itself", () => {
  const months = (first: Line[], then: Line[]) => { const t = totalsIn(reg("us"), passes, run("2026-02", first), run("2026-03", then)); return [t.get("2026-02-usd"), t.get("2026-03-usd"), t.get("2026-q1-usd")]; };
  const riding = (n: number, more = 0): Line[] => [...three, line("di", 4000), line("ed", 5000)].map((l, i) => line(l.person, l.gross.value, i < n ? { transit: 100 + more } : {}));
  assert.deepEqual(months(riding(3), riding(4)).map((t) => [t?.shown_to, t?.benefits?.[0]?.given]), [["everyone", 300], ["everyone", undefined], ["everyone", undefined]], "one more rides");
  assert.deepEqual(months(riding(3), riding(3, 5)).map((t) => t?.benefits?.[0]?.given), [300, 315, 615], "all three ride for more");
  const timed = (more: number): Line[] => three.map((l, i) => ({ ...l, hours: 100 + (i < more ? 10 : 0) }));
  assert.deepEqual([1, 3].map((n) => months(timed(0), timed(n))[1]?.hour_of_work), [undefined, 19.090909], "the hours of one person");
  const taxed = (n: number): Line[] => three.map((l, i) => ({ ...l, items: l.items!.map((x) => (x.kind === "deduction" && i < n ? { ...x, amount: usd(x.amount.value + 7) } : x)) }));
  assert.deepEqual([1, 3].map((n) => months(taxed(0), taxed(n))[1]?.taxes), [undefined, [{ tax_registration: "us", owed: 921 }]], "the tax held back from one person");
});

test("an employer's tax the pay run gives only as one figure is shown again only while it is the same", () => {
  const plain = three.map(({ items: _none, ...l }) => l), whole = (month: string, tax: number): Rec => { const r = run(month, plain); return rec(PayRun, { ...asRecord(PayRun, r.value)!, employer_tax_total: usd(tax) }); };
  const next = (tax: number) => totalsIn(reg("us"), whole("2026-02", 300), whole("2026-03", tax)).get("2026-03-usd");
  assert.deepEqual([next(300)?.employer_tax, next(310)?.employer_tax, next(310)?.shown_to], [300, undefined, "everyone"], "nobody can say whose tax went up");
});

test("nobody given a benefit is said to be nobody, and a figure left out is not said to be nothing", () => {
  assert.deepEqual(totalsIn(reg("us"), passes, run("2026-03", three)).get("2026-03-usd")?.benefits, [{ benefit: "transit", people: 0, given: 0, saved: 0 }]);
});

test("over two years of joining, leaving and raises no two totals ever shown differ by one or two people", () => {
  let seed = 697;
  const chance = (p: number): boolean => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 < p; };
  for (const start of [3, 5, 10]) for (let business = 0; business < 6; business++) {
    const made: Rec[] = [reg("us")], seen = new Map<string, ReadonlyMap<string, number>>();
    let staff = new Map(Array.from({ length: start }, (_, i) => [`p${i}`, 1000 + i * 137])), next = start, stood: readonly Rec[] = [], open = 0;
    for (let m = 0; m < 24; m++) {
      if (m) staff = new Map([...staff].filter((_, i) => i === 0 || !chance(0.04)).map(([p, pay]) => [p, chance(0.06) ? pay + 50 : pay]));
      while (m && chance(0.2)) staff.set(`p${next++}`, 1500 + next * 11);
      const month = `${2025 + Math.floor(m / 12)}-${String(m % 12 + 1).padStart(2, "0")}`;
      made.push(run(month, [...staff].map(([p, pay]) => line(p, pay))));
      stood = addUp(`${month}-28`, stood, ...made);
      const t = totalIn(stood, `${month}-usd`);
      if (t.shown_to !== "everyone") continue;
      open++;
      for (const [when, was] of seen) { const n = [...new Set([...was.keys(), ...staff.keys()])].filter((p) => was.get(p) !== staff.get(p)).length; assert.ok(n === 0 || n >= 3, `${when} and ${month} differ by ${n}`); }
      seen.set(month, new Map(staff));
    }
    assert.ok(open > 0);
  }
});

/** The business once Naive has written its payroll totals and the one of the year ahead. */
const totalled = (f: Facts): Facts => ["9.5.3.3", "9.5.3.1"].reduce((g, id) => runs(g, Object.fromEntries(Object.entries(program.activities[id]?.tasks ?? {}).filter(([, t]) => t.kind === "compute" && t.writes === placeOf(PayrollTotal)))).after, f);
/** Two others paid the same way beside somebody. */
const withTwo = (l: Line): Line[] => [l, { ...l, person: `${l.person}-2` }, { ...l, person: `${l.person}-3` }];
const paidOut = (day: string, lines: Line[], more: Partial<PayRun> = {}): Rec => rec(PayRun, { id: `run-${day.slice(0, 7)}`, status: "completed", period_start: `${day.slice(0, 7)}-01`, period_end: day, pay_date: day, currency: "USD", lines, ...more });
const rate = (id: string, rate_percent: number): Rec => rec(TaxRegistration, { id, status: "active", tax_scheme: "payroll", jurisdiction: id, authority: `Office of ${id}`, company_id: `${id}-1`, rate_percent });

test("the plan is asked and read only from a year everybody may see, and one person who joins closes it", () => {
  const plain = (person: string, gross = 1000): Line => ({ person, gross: usd(gross), net: usd(gross * 0.8) }), trio = withTwo(plain("kim"));
  const rules = [rate("old-age", 10), rec(Policy, policyOf("benefits", "labour", [{ id: "transit", name: "Transit passes, for each person in a year", amount: usd(1200) }]))];
  const asked = (then: Line[]) => { const f = totalled(factsOf("2026-03-02", ...rules, paidOut("2026-01-31", trio, { employer_tax_total: usd(300) }), paidOut("2026-02-28", then, { employer_tax_total: usd(300) }))); return [canBeAsked(f), planToMake(f).length]; };
  assert.deepEqual([asked(trio), asked([...trio, plain("lee")]), asked([...trio, ...withTwo(plain("lee"))])], [[true, 1], [false, 0], [true, 1]]);
  const january = totalled(factsOf("2026-02-02", ...rules, paidOut("2026-01-31", trio, { employer_tax_total: usd(300) }))), raise = [plain("kim", 1100), ...trio.slice(1)];
  const later = totalled(withRequests(factsOf("2026-02-20", ...rules, paidOut("2026-01-31", trio, { employer_tax_total: usd(300) }), paidOut("2026-02-15", raise, { employer_tax_total: usd(310) })), placeOf(PayrollTotal), january.records.get(placeOf(PayrollTotal)) ?? []));
  assert.deepEqual([canBeAsked(january), canBeAsked(later)], [true, false], "the year ahead shown in January would tell the raise");
});

test("a saving whose figure is left out of the total is not said to be nothing", () => {
  const plan: DecisionRecord = { id: "payroll-tax-plan-2026", question: "Which savings?", status: "decided", answer: "transit", outcomes: [{ id: "transit", projected: "120 USD less employer payroll tax", by: "2026-12-31" }] };
  const pass = { kind: "earning" as const, code: "transit", description: "Transit pass", amount: usd(100) }, salary = { kind: "earning" as const, code: "salary", description: "Salary", amount: usd(1000) };
  const f = totalled(factsOf("2026-03-02", rec(DecisionRecord, plan), rec(Policy, policyOf("benefits", "labour", [{ id: "transit", name: "Transit passes", amount: usd(1200) }])),
    paidOut("2026-01-31", withTwo({ person: "kim", gross: usd(1000), net: usd(900), items: [salary] }).map((l, i) => (i ? l : { ...l, items: [salary, pass] })), { employer_tax_total: usd(300) })));
  assert.equal(followed(f, plan).outcomes?.[0]?.actual, undefined);
  assert.deepEqual(savingsNotSaid(f), ["no payroll total of 2026 that everybody may see says what transit has saved"]);
});
