// General accounting and reporting (9.3) on businesses that are not the ones its examples hold: two of each main record,
// two currencies, a zero, a second run, and one odd record among good ones. Every value is made up.
//
//   node packages/naive/src/functions/finance/9.3-perform-general-accounting-and-reporting/9.3-programs-test.ts
import { test } from "node:test";
import { deepEqual, equal, match } from "node:assert/strict";
import { asksInCode, requestOf } from "../asks-for-records.ts";
import { but, carried, each, factsOf, from, runs, without } from "../records-for-tests.ts";
import { example as promises } from "../silent-activities/examples/9.3.1.1.ts";
import { example as limits } from "../silent-activities/examples/9.3.1.4.ts";
import { example as tools } from "../silent-activities/examples/9.3.1.5.ts";
import { example as balance } from "../silent-activities/examples/9.3.2.8.ts";
import { example as register } from "../silent-activities/examples/9.3.3.2.ts";
import { example as count } from "../silent-activities/examples/9.3.3.8.ts";
import { example as tax } from "../silent-activities/examples/9.3.3.9.ts";
import { example as unit } from "../silent-activities/examples/9.3.4.3.ts";
import { example as cost } from "../silent-activities/examples/9.3.4.4.ts";
import { example as board } from "../silent-activities/examples/9.3.4.5.ts";
import { example as filings } from "../silent-activities/examples/9.3.4.6.ts";
import { example as returns } from "../silent-activities/examples/9.3.4.7.ts";
import { missingForPromises, promisesWanted } from "./9.3.1-manage-financial-policies-and-procedures/9.3.1.1-negotiate-service-level-agreements/service-promises.ts";
import { kindsWithoutLimit, rightsWanted } from "./9.3.1-manage-financial-policies-and-procedures/9.3.1.4-set-and-enforce-approval-limits/approval-limits.ts";
import { financeToolsWanted, kindsWithoutOneSource } from "./9.3.1-manage-financial-policies-and-procedures/9.3.1.5-establish-common-financial-systems/official-sources.ts";
import { booksToBalance, trialBalance } from "./9.3.2-perform-general-accounting/9.3.2.8-prepare-trial-balance/trial-balance.ts";
import { correctionsWanted } from "./9.3.3-perform-fixed-asset-accounting/9.3.3.2-maintain-fixed-asset-master-data-files/register-gaps.ts";
import { countAndFindings, countFigures } from "./9.3.3-perform-fixed-asset-accounting/9.3.3.8-track-fixed-assets-including-physical-inventory/yearly-count.ts";
import { besideTheSchedule, taxSchedule } from "./9.3.3-perform-fixed-asset-accounting/9.3.3.9-provide-fixed-asset-data-to-support-tax-statutory-and-regulatory-reporting/tax-schedule.ts";
import { unitBooks, unitReport } from "./9.3.4-perform-financial-reporting/9.3.4.3-perform-business-unit-reporting-review-management-reports/unit-report.ts";
import { costBooks, costReport } from "./9.3.4-perform-financial-reporting/9.3.4.4-perform-consolidated-reporting-review-of-cost-management-reports/cost-report.ts";
import { boardFigures, boardPapers } from "./9.3.4-perform-financial-reporting/9.3.4.5-prepare-statements-for-board-review/board-papers.ts";
import { reportsWanted } from "./9.3.4-perform-financial-reporting/9.3.4.6-produce-quarterly-annual-filings-and-shareholder-reports/filings-and-owners.ts";
import { returnsWanted } from "./9.3.4-perform-financial-reporting/9.3.4.7-produce-regulatory-reports/regulator-returns.ts";

const TODAY = "2026-03-02";
const usd = (value: number) => ({ value, currency: "USD" }), eur = (value: number) => ({ value, currency: "EUR" });

test("two finance tools are asked about apart, and one with no contract holds up only itself", () => {
  const f = factsOf(TODAY, ...promises.business, but(from(promises, "test-books-tool"), { id: "till", title: "The till", system: "Till Co" }), but(from(promises, "test-books-tool"), { id: "bank", title: "The bank", system: "A Bank" }), but(from(promises, "test-books-contract"), { id: "till-contract", counterparty: "Till Co" }));
  deepEqual(promisesWanted.wants(f).map(requestOf), ["wants-service-level--connection--test-books-tool", "wants-service-level--connection--till"]);
  equal(promisesWanted.ready.holds(f), true);
  deepEqual(missingForPromises(f), ["a contract that stands with the provider of The bank"]);
});
test("two policies ask for two rights, a limit on anything else asks for none, and a kind of decision with no limit is named", () => {
  const policy = from(limits, "test-spending-policy"), rights = from(limits, "decision-rights");
  const f = factsOf(TODAY, policy, but(policy, { id: "refunds", limits: [{ id: "refund", name: "Refunds", amount: eur(80) }, { id: "hours", name: "Hours a week", text: "40" }] }), but(rights, { classes: [...[rights.value["classes"]].flat(), { id: "hire", description: "Hiring", owner: "test-founder", level: "decide" }] }));
  const { wrote, after } = runs(f, asksInCode(rightsWanted));
  deepEqual(Object.keys(wrote), ["wants-delegation--policy--test-spending-policy", "wants-delegation--policy--refunds"]);
  match(String(wrote["wants-delegation--policy--refunds"]?.["about"]), /^Give a right to approve Refunds \(refund\) up to 80 EUR\. Above that, test-founder decides\. Nobody has yet listed/);
  deepEqual(kindsWithoutLimit(f), { "Kinds of approval that have no limit, or no role above the limit": ["hire"] });
  deepEqual(runs(after, asksInCode(rightsWanted)).wrote, {});
});
test("two tools for one kind of record are a question, and three kinds with one source each are none", () => {
  const tool = from(tools, "test-billing-tool"), for_ = (id: string, record: string) => but(tool, { id, authoritative_for: [{ record, attribute: "*" }] });
  const twice = factsOf(TODAY, tool, for_("other-bills", "invoice"), for_("books", "journal-entry"), for_("bank", "payment"));
  deepEqual(kindsWithoutOneSource(twice), { "Kinds of money record with no official source, or with more than one": { invoice: ["test-billing-tool", "other-bills"] } });
  deepEqual(financeToolsWanted.wants(twice).map((w) => [requestOf(w), typeof w.about === "string" ? w.about : w.about.must]), [["wants-connection--connection--test-billing-tool-invoice", ["invoice", "test-billing-tool", "other-bills"]]]);
  deepEqual(financeToolsWanted.wants(factsOf(TODAY, tool, for_("books", "journal-entry"), for_("bank", "payment"))), []);
});

test("a balance is never made from two currencies, an account with nothing on it stands at zero, and a draft is not counted", () => {
  const sale = from(balance, "test-sale"), lines = (money: typeof usd) => [{ account: "test-cash", debit: money(10) }, { account: "test-sales", credit: money(10) }];
  equal(booksToBalance.holds(factsOf(TODAY, ...balance.business, but(sale, { id: "abroad", lines: lines(eur) }))), false);
  const quiet = trialBalance(factsOf(TODAY, ...without(balance, "test-rent-paid", "test-rent-owed"), but(sale, { id: "later", status: "draft", lines: lines(usd) })));
  deepEqual(quiet["Each account's balance, before and after adjustments"], { "test-cash": { before: 200, after: 200 }, "test-accrued": { before: 0, after: 0 }, "test-sales": { before: -200, after: -200 }, "test-rent": { before: 0, after: 0 } });
});

test("each asset that differs is asked about on its own, a second run asks nothing, and a register put right takes its question back", () => {
  const bench = from(register, "test-bench"), bill = from(register, "test-bill");
  const second = [but(bench, { id: "saw", name: "Saw", cost: 90, spend: "saw-spend" }), but(bill, { id: "saw-bill", order: undefined, spend: "saw-spend", lines: [{ description: "Saw", line_amount: usd(100) }], payable_amount: usd(100) })];
  const first = runs(factsOf(TODAY, ...register.business, ...second), asksInCode(correctionsWanted));
  deepEqual(Object.keys(first.wrote), ["wants-fixed-asset--fixed-asset--test-bench", "wants-fixed-asset--fixed-asset--saw", "wants-fixed-asset--lease--test-van-lease"]);
  deepEqual(runs(first.after, asksInCode(correctionsWanted)).wrote, {});
  const right = carried(first.after, factsOf(TODAY, ...without(register, "test-bench"), but(bench, { cost: 1200 }), ...second));
  deepEqual(each(runs(right, asksInCode(correctionsWanted)).wrote, "status"), { "wants-fixed-asset--fixed-asset--test-bench": "withdrawn" });
});
test("a subscription is no asset, and assets of two currencies are never added", () => {
  const plan = but(from(register, "test-bill"), { id: "plan", order: undefined, spend: "plan-spend", lines: [{ description: "Test plan", line_amount: usd(20) }], payable_amount: usd(20) });
  equal(correctionsWanted.wants(factsOf(TODAY, ...register.business, plan)).some((w) => requestOf(w).includes("plan")), false);
  const laptop = from(count, "test-laptop"), f = factsOf(TODAY, ...count.business, but(laptop, { id: "phone", currency: "EUR", cost: 300 }));
  deepEqual(Object.keys(runs(f, asksInCode(countAndFindings)).wrote), ["wants-fixed-asset--2026-12-31--fixed-asset--test-bench-count", "wants-audit-finding--fixed-asset--test-laptop", "wants-audit-finding--fixed-asset--phone"]);
  deepEqual(Object.values(countFigures(f)), [{ toFind: 1, lost: 2, lostCost: { USD: 900, EUR: 300 } }]);
});
test("a count that was answered stands, and the next year asks again", () => {
  const f = factsOf(TODAY, ...count.business), answered = carried(runs(f, asksInCode(countAndFindings)).after, f, "approved");
  deepEqual(runs(answered, asksInCode(countAndFindings)).wrote, {});
  deepEqual(Object.keys(runs({ ...answered, today: "2027-01-04" }, asksInCode(countAndFindings)).wrote), ["wants-fixed-asset--2027-12-31--fixed-asset--test-bench-count"]);
});
test("the tax figures keep each currency apart, drop what was reversed and say what nobody wrote down", () => {
  const worn = from(tax, "test-year-depreciation"), laptop = from(tax, "test-laptop");
  const f = factsOf(TODAY, ...tax.business, but(from(tax, "test-bench"), { id: "desk", cost: 50, currency: "EUR" }), but(laptop, { id: "van", disposal: { date: "2025-11-01", method: "sold", wiped: null } }), but(worn, { id: "wrong" }), but(worn, { id: "undone", reverses: "wrong" }));
  deepEqual(Object.values(taxSchedule(f)), [{ added: { "test-bench": usd(1200), desk: eur(50) }, left: { "test-laptop": usd(200), van: null } }, 240]);
  deepEqual(besideTheSchedule(f), ["the figures are for 2025", "nobody has written down what van fetched"]);
});

test("two units are reported apart, one with no plan has no gap, and a cost with no unit is asked about", () => {
  const entry = from(unit, "test-february"), of = (org_unit?: string) => [{ account: "test-clay", debit: usd(70), ...(org_unit ? { org_unit } : {}) }, { account: "test-cash", credit: usd(70) }];
  const f = factsOf(TODAY, ...without(unit, "test-budget"), but(entry, { id: "studio", lines: of("studio") }));
  deepEqual(unitReport(f)["The unit's income and spending, for the month and the year so far"], { "test-shop": { month: { income: 1000, spending: 400 }, year: { income: 1800, spending: 700 } }, studio: { month: { income: 0, spending: 70 }, year: { income: 0, spending: 70 } } });
  equal(unitReport(f)["The gap to the budget, in money and percent"], null);
  equal(unitBooks.lacks?.(factsOf(TODAY, ...unit.business, but(entry, { id: "nobodys", lines: of() }))), "the unit that journal-entry nobodys is for");
});
test("a shared cost is spread only by a rule somebody wrote, and the parts add up to the whole", () => {
  const rent = from(cost, "test-rent"), costs = from(cost, "test-costs"), thirds = [["a", 1], ["b", 1], ["c", 1]].map(([org_unit, n]) => ({ account: "test-clay", debit: usd(Number(n)), org_unit }));
  const books = (cost_driver?: string) => factsOf(TODAY, ...without(cost, "test-rent", "test-costs"), but(rent, { cost_driver }), but(costs, { lines: [...thirds, { account: "test-rent", debit: usd(100) }, { account: "test-cash", credit: usd(103) }] }));
  deepEqual(costReport(books("The same for each unit"))["How each shared cost is spread over the units"], { "test-rent": { a: 33.33, b: 33.33, c: 33.34 } });
  deepEqual(costReport(books("Square metres"))["How each shared cost is spread over the units"], {});
});

test("two statements are two papers, one nobody explained waits alone, and a meeting that was held is not the next one", () => {
  const statement = from(board, "test-year-statement"), unexplained = [{ line: "Costs", amount: usd(9), prior_amount: usd(5) }];
  const f = factsOf(TODAY, ...board.business, but(statement, { id: "sheet", kind: "balance-sheet" }), but(statement, { id: "odd", figures: unexplained }));
  deepEqual(Object.keys(runs(f, asksInCode(boardPapers)).wrote), ["wants-board-meeting--financial-statement--test-year-statement", "wants-board-meeting--financial-statement--sheet"]);
  equal(boardPapers.ready.holds(factsOf(TODAY, ...without(board, "test-year-statement"), but(statement, { figures: unexplained }))), false);
  equal(boardPapers.ready.holds(factsOf(TODAY, ...without(board, "test-spring-meeting"), but(from(board, "test-spring-meeting"), { held_on: "2026-01-20" }))), false);
});
test("each authority and each quarter is asked for apart, and one duty two activities know is asked about once", () => {
  const duty = from(filings, "test-yearly-report"), statement = from(filings, "test-year-statement"), quarter = but(statement, { id: "q4", period_start: "2025-10-01" });
  const f = factsOf(TODAY, ...filings.business, from(returns, "test-registration"), quarter, but(duty, { id: "bank", authority: "A Bank", recurrence: "quarterly" }));
  const first = runs(f, asksInCode(reportsWanted));
  deepEqual(Object.keys(first.wrote), ["wants-filing--2025-12-31--obligation--test-yearly-report", "wants-filing--2025-12-31--obligation--bank", "wants-stakeholder-update--2025-12-31--ownership--ownership"]);
  deepEqual(each(first.wrote, "basis"), { "wants-filing--2025-12-31--obligation--test-yearly-report": ["test-yearly-report", "test-year-statement"], "wants-filing--2025-12-31--obligation--bank": ["bank", "q4"], "wants-stakeholder-update--2025-12-31--ownership--ownership": ["test-year-statement"] });
  const { wrote } = runs(carried(first.after, factsOf(TODAY, ...returns.business, duty)), asksInCode(returnsWanted));
  deepEqual(Object.keys(wrote), ["wants-filing--2025-12-31--obligation--test-survey"]);
});
test("a founder who owns everything is sent nothing, and a statement that is taken back takes its requests back", () => {
  const f = factsOf(TODAY, ...filings.business), owned = from(filings, "ownership"), asked = runs(f, asksInCode(reportsWanted)).after;
  const alone = but(owned, { grants: [{ holder: "test-founder", class: "ordinary", amount: 1000 }] });
  deepEqual(Object.keys(runs(factsOf(TODAY, ...without(filings, "ownership"), alone), asksInCode(reportsWanted)).wrote), ["wants-filing--2025-12-31--obligation--test-yearly-report"]);
  const back = carried(asked, factsOf(TODAY, ...without(filings, "test-year-statement"), but(from(filings, "test-year-statement"), { status: "superseded" })));
  deepEqual(each(runs(back, asksInCode(reportsWanted)).wrote, "status"), { "wants-filing--2025-12-31--obligation--test-yearly-report": "withdrawn", "wants-stakeholder-update--2025-12-31--ownership--ownership": "withdrawn" });
});

test("a budget or a limit in another currency is never held against the books", () => {
  const budget = cost.business.find((r) => r.record.id === "budget"), policy = cost.business.find((r) => r.record.id === "policy");
  if (!budget || !policy) throw new Error("the example holds both");
  const GAP = "The gap to the budget, and whether it is large enough to need an answer", others = without(cost, budget.id, policy.id);
  const abroad = factsOf(TODAY, ...others, policy, but(budget, { currency: "EUR" }));
  equal(costReport(abroad)[GAP], null);
  match(String(costBooks.lacks?.(abroad)), new RegExp(`the budget ${budget.id} in USD, because the books are in USD and it is in EUR`));
  const euros = [policy.value["limits"]].flat().map((l) => ({ ...Object(l), amount: eur(1) }));
  equal(JSON.stringify(costReport(factsOf(TODAY, ...others, budget, but(policy, { limits: euros })))[GAP]).includes("large"), false);
  deepEqual(costReport(factsOf(TODAY, ...cost.business, but(budget, { id: "old", start: "2020-01" }))), costReport(factsOf(TODAY, ...cost.business)), "the budget that began last is the one, and two are never added up");
});
test("the largest adjustments are listed for each currency, and never one against another", () => {
  const month = String(from(board, "test-year-statement").value["period_end"]).slice(0, 7), one = (id: string, m: ReturnType<typeof usd>) => but(from(balance, "test-sale"), { id, status: "issued", source: "adjustment", period: month, entry_date: `${month}-20`, explanation: "Made up", lines: [{ account: "a", debit: m }, { account: "b", credit: m }] });
  const f = factsOf(TODAY, ...board.business.filter((r) => r.record.id !== "journal-entry"), one("small", usd(5)), one("big", usd(9)), one("yen", eur(700)));
  deepEqual(boardFigures(f)["The largest adjustments at the period end"], { EUR: { yen: 700 }, USD: { big: 9, small: 5 } });
});
