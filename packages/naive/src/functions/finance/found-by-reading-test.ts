// Faults that reading the code of Finance's activities found while every other test passed, one test for each. Every value
// is made up.
//
//   node packages/naive/src/functions/finance/found-by-reading-test.ts
import { test } from "node:test";
import { deepEqual, match } from "node:assert/strict";
import { placeOf } from "../../engine/program/acts.ts";
import type { Check } from "../../engine/program/program.ts";
import { BillOfMaterials } from "../../records/types/bill-of-materials.record.ts";
import { Contract } from "../../records/types/contract.record.ts";
import { Customer } from "../../records/types/customer.record.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../records/types/exchange-rate.record.ts";
import { Forecast } from "../../records/types/forecast.record.ts";
import { Invoice } from "../../records/types/invoice.record.ts";
import { JournalEntry } from "../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../records/types/money-account.record.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { Product } from "../../records/types/product.record.ts";
import { Project } from "../../records/types/project.record.ts";
import { Quote } from "../../records/types/quote.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { Supplier } from "../../records/types/supplier.record.ts";
import { customerProfit } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.1-assess-customer-and-product-profitability/customer-profit.ts";
import { lifeCycleCost } from "./9.1-perform-planning-and-management-accounting/9.1.5-evaluate-and-manage-financial-performance/9.1.5.3-perform-life-cycle-costing/life-cycle-cost.ts";
import { program as currency } from "./9.10-manage-international-funds-consolidation/9.10.3-monitor-currency-exposure-hedge-currency/program.ts";
import { program as adjustments } from "./9.2-perform-revenue-accounting/9.2.5-manage-and-process-adjustments-deductions/program.ts";
import { addsResults } from "./9.4-manage-fixed-asset-project-accounting/9.4.2-perform-capital-project-accounting/9.4.2.5-measure-financial-returns-on-completed-capital-projects/project-results.ts";
import { feesEntry, markBills } from "./9.7-manage-treasury-operations/9.7.2-manage-cash/9.7.2.8-analyze-negotiate-resolve-and-confirm-bank-fees/bank-fees.ts";
import { creditExit } from "./9.7-manage-treasury-operations/9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.4-manage-exposure-risk/credit-exposure.ts";
import { but, each, factsOf, from, money, policyOf, runs, saidBy, withRequests, without } from "./records-for-tests.ts";
import { example as answered } from "./silent-activities/examples/9.2.5.3.ts";
import { example as finished } from "./silent-activities/examples/9.4.2.5.ts";
import { rec, type Rec } from "./silent-activities/what-an-activity-writes.ts";

const TODAY = "2026-03-02", usd = money("USD"), gbp = money("GBP");
/** One figure an activity says, by the words its line starts with. */
const figure = (said: { readonly why: string }, words: string): unknown => { const line = said.why.split("\n").find((l) => l.startsWith(words)); return line === undefined ? undefined : JSON.parse(line.slice(line.indexOf(": ") + 2)); };
const said = (a: { readonly exit: Check }, ...records: readonly Rec[]) => a.exit.check(factsOf(TODAY, ...records));
const account = (id: string, account_type: "asset" | "income" | "expense", more: object = {}): Rec => rec(LedgerAccount, { id, status: "active", code: id.toUpperCase(), name: id, account_type, ...more });

test("a cost nobody called fixed or moving counts as fixed, and the report says so", () => {
  const { lowers } = said(customerProfit, account("test-sales", "income"), account("test-rent", "expense"),
    rec(JournalEntry, { id: "test-entry", status: "issued", entry_date: "2026-02-28", period: "2026-02", lines: [{ account: "test-rent", debit: usd(500) }, { account: "test-bank", credit: usd(500) }] }));
  match(lowers ?? "", /Nobody said whether test-rent moves with sales, so it counts as a fixed cost/);
});

type Line = Forecast["lines"][number];
const plan = (id: string, kind: Forecast["kind"], period_start: string, ...lines: readonly [Partial<Line>, ...(readonly Partial<Line>[])]): Rec =>
  rec(Forecast, { id, kind, scenario: "base", status: "approved", period_start, period_end: "2027-12-31", lines: lines.map((l) => ({ period: "2026", measure: "units", product: "test-lamp", life_stage: "operation" as const, ...l })) });
const lamp: readonly Rec[] = [rec(Product, { id: "test-lamp", name: "Test lamp", description: "A made up product", offering: "product", status: "live" }),
  rec(BillOfMaterials, { id: "test-lamp-parts", product: "test-lamp", status: "approved", unit_cost: usd(3), lines: [{ item: "test-wood", quantity: 2 }] }),
  rec(Project, { id: "test-launch", name: "Launch the test lamp", purpose: "Put a product on sale", sponsor: "test-founder", kind: "product", status: "active", budget: usd(100) })];
const lifeCost = (...plans: readonly Rec[]): unknown => figure(said(lifeCycleCost, ...lamp, ...plans), "The cost of the whole life");

test("a later forecast that covers a year for another product leaves this one's year standing", () => {
  const first = plan("test-first", "cost", "2026-01-01", { quantity: 10 }), later = plan("test-later", "cost", "2026-06-01", { product: "test-rug", quantity: 4 }, { period: "2027", quantity: 1 });
  deepEqual(lifeCost(first, later), { development_and_launch: 100, running: 33, retirement: 0, whole: 133 });
});

test("what customers will pay in a forecast of sales is no cost of the product", () => {
  deepEqual(lifeCost(plan("test-sales", "sales", "2026-01-01", { quantity: 10, amount: usd(500) })), { development_and_launch: 100, running: 30, retirement: 0, whole: 130 });
});

test("an answer about a currency that no bill gives a day for is not asked for again the next day", () => {
  const rate = rec(ExchangeRate, { id: "test-rate", base_currency: "GBP", quote_currency: "USD", rate: 1.25, rate_date: "2026-03-01", kind: "spot", source: "Central bank" });
  const business = [account("test-dollars", "asset", { currency: "USD", money_account: "test-bank" }), rate,
    rec(JournalEntry, { id: "test-in", status: "issued", entry_date: "2026-02-01", source: "bank-statement", lines: [{ account: "test-dollars", debit: usd(1000) }, { account: "test-sales", credit: usd(1000) }] }),
    rec(Policy, policyOf("treasury", "treasury", [{ id: "any", name: "Any one currency", amount: gbp(100) }]))];
  const answer = rec(DecisionRecord, { id: "hedge-usd-2026-02-01", question: "How much of our open USD do we cover?", status: "decided", answer: "Cover nothing and carry the risk" });
  deepEqual([[], [answer]].map((more) => saidBy(currency, "9.10.3.N1", factsOf(TODAY, ...business, ...more)).ok), [false, true]);
});

test("a promise to reduce or shorten something is kept by a reading below its target", () => {
  const press = from(finished, "test-press");
  for (const what of ["Reducing the hours a part takes", "Shortened wait for a part", "Lowering the waste"]) {
    const { wrote } = runs(factsOf(TODAY, ...without(finished, "test-press"), but(press, { benefits: [{ what, metric: "test-parts-a-day", target: 50 }] })), addsResults);
    match(JSON.stringify(each(wrote, "outcomes")), /"actual":"42","result":"met"/, what);
  }
  const more = runs(factsOf(TODAY, ...without(finished, "test-press"), but(press, { benefits: [{ what: "Win a few more customers", metric: "test-parts-a-day", target: 40 }] })), addsResults);
  match(JSON.stringify(each(more.wrote, "outcomes")), /"actual":"42","result":"met"/, "a few more is no promise of less");
});

test("a bank's fee bill is checked when the account and the price list name the party behind the supplier", () => {
  const charge = { description: "Monthly account fee", quantity: 1, unit_price: usd(15), line_amount: usd(15) };
  const f = factsOf(TODAY, rec(Supplier, { id: "test-supplier", party: "test-bank", name: "Test bank", status: "approved", supplies: ["Banking"] }), rec(MoneyAccount, { id: "main", name: "Main account", party: "test-bank" }),
    rec(Quote, { id: "prices", direction: "received", status: "issued", party: "test-bank", issue_date: "2026-01-01", lines: [{ id: "fee", description: charge.description, quantity: 1, unit_price: usd(12) }] }),
    rec(Invoice, { id: "dear", direction: "received", status: "issued", supplier: "test-supplier", issue_date: "2026-02-28", currency: "USD", payable_amount: usd(15), lines: [charge] }));
  deepEqual([feesEntry.holds(f), markBills(f).map((b) => b.id)], [true, ["dear"]]);
});

test("a guarantee that names the party behind the customer comes off what the customer owes", () => {
  const business = [rec(Invoice, { id: "sale", direction: "issued", status: "issued", customer: "test-buyer", issue_date: "2026-02-01", due_date: "2026-04-01", currency: "USD", payable_amount: usd(300), lines: [{ description: "Work", line_amount: usd(300) }] }),
    rec(DecisionRecord, { id: "credit-test-buyer", question: "How much credit does the buyer get?", status: "decided", answer: "50 USD", decided_at: "2026-01-05T00:00:00Z" }),
    rec(Contract, { id: "promise", status: "issued", title: "Guarantee of payment", counterparty: "test-company", contract_type: "other", starts: "2026-01-01", ends: "2026-12-31", amount: usd(100) })];
  const over = (...more: readonly Rec[]) => figure(creditExit(factsOf(TODAY, ...business, ...more)), "How much more each customer owes");
  deepEqual(over(), { "test-buyer": 250 });
  deepEqual(over(rec(Customer, { id: "test-buyer", party: "test-company", status: "active" })), { "test-buyer": 150 });
});

test("the request for an answer is withdrawn once the customer lets the complaint go", () => {
  const opened = factsOf(TODAY, ...answered.business), first = runs(opened, adjustments.activities["9.2.5.3"]?.tasks ?? {});
  const letGo = factsOf(TODAY, ...without(answered, "test-case-3"), but(from(answered, "test-case-3"), { status: "closed" }));
  const left = runs(withRequests(letGo, placeOf(Request), first.after.records.get(placeOf(Request)) ?? []), adjustments.activities["9.2.5.3"]?.tasks ?? {});
  deepEqual([Object.values(each(first.wrote, "status")), Object.values(each(left.wrote, "status"))], [["requested"], ["withdrawn"]]);
});
