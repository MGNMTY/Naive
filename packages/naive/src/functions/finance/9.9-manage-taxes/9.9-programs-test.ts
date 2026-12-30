// Taxes (9.9) on businesses that are not the ones its examples hold: a tax with something to claim back, two states, a
// country whose money is quoted the other way round, a loss, a month with no sales, a second run and one odd record among
// good ones. Every name and figure is made up.
//
//   node packages/naive/src/functions/finance/9.9-manage-taxes/9.9-programs-test.ts
import { test } from "node:test";
import { deepEqual, equal, match } from "node:assert/strict";
import { placeOf } from "../../../engine/program/acts.ts";
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { ask } from "../open-questions.ts";
import { asks, factsOf, raisedBy, withRequests } from "../records-for-tests.ts";
import { type Rec, rec, TEST_NOW } from "../silent-activities/what-an-activity-writes.ts";
import { planChoices, strategyChoices, taxPlan, taxStrategy } from "./9.9.1-develop-tax-strategy-and-plan/tax-choices.ts";
import { taxQuestions } from "./9.9.2-process-taxes/tax-questions.ts";
import { returnsAbroad, returnsAtHome } from "./9.9.2-process-taxes/tax-returns.ts";
import { lettersToAnswer, taxWatch } from "./9.9.2-process-taxes/tax-watch.ts";

const TAX = "The tax for the period line by line, before and after credits and payments already made";
const money = (value: number, currency = "USD") => ({ value, currency });
const reg = (id: string, over: Partial<TaxRegistration> = {}): Rec => rec(TaxRegistration, { id, status: "active", tax_scheme: "sales-and-use", scheme_name: `${id} tax`, jurisdiction: "US-TX", rate_percent: 8, filing_frequency: "monthly", next_due: "2026-03-20", ...over });
const bill = (id: string, tax: number, over: Partial<Invoice> = {}, rate = 8, currency = "USD"): Rec => rec(Invoice, {
  id, direction: "issued", status: "issued", customer: "buyer", issue_date: "2026-02-10", currency, lines: [{ description: "Work", line_amount: money(100, currency), tax_percent: rate }], tax_total: money(tax, currency), payable_amount: money(100 + tax, currency), ...over,
});
const entry = (id: string, tax: number, over: Partial<JournalEntry> = {}, account = "sales-tax-owed"): Rec => rec(JournalEntry, { id, status: "issued", entry_date: "2026-02-12", period: "2026-02", source: "payment", lines: [{ account: "cash", debit: money(tax) }, { account, credit: money(tax) }], ...over });
const paid = (id: string, amount: number, to?: string): Rec => rec(Payment, { id, status: "fulfilled", direction: "outgoing", amount: money(amount), value_date: "2026-02-25", ...(to ? { tax_period: { tax_registration: to, period_start: "2026-02-01", period_end: "2026-02-28" } } : { counterparty: "someone" }) });
const other = paid("rent", 500);
const duty = (id: string, over: Partial<Obligation> = {}): Rec => rec(Obligation, { id, title: id, kind: "tax", authority: "An office", basis: "Act 1", recurrence: "monthly", due_date: "2026-03-20", prep_days: 5, owner: "dana", status: "upcoming", ...over });

test("tax on what was bought and a credit note come off a value added tax, and more off than on is a refund", () => {
  const vat = reg("vat", { tax_scheme: "vat", jurisdiction: "GB", rate_percent: 20 }), noBooks = entry("none", 0, { status: "void" });
  const f = factsOf(TEST_NOW, vat, noBooks, other, bill("sold", 20, {}, 20, "GBP"), bill("back", 5, { kind: "credit-note" }, 20, "GBP"), bill("bought", 40, { direction: "received" }, 20, "GBP"), bill("later", 99, { issue_date: "2026-03-01" }, 20, "GBP"));
  deepEqual(returnsAtHome.find(f).figures[TAX], { lines: { back: -5, bought: -40, sold: 20 }, before: -25, after: -25 });
  match(String(asks(returnsAtHome, f).raised["wants-filing--2026-02-28--tax-registration--vat"]), /The tax for the period is -25 GBP, so that much is owed back\.$/);
});
test("each state has its own return, by the rate on the bill and the name of the account, and a payment counts for its own", () => {
  const f = factsOf(TEST_NOW, reg("texas"), reg("ohio", { jurisdiction: "US-OH", rate_percent: 5 }), bill("a", 8), bill("b", 5, {}, 5), entry("c", 3, {}, "sales-tax-owed-ohio"), other, paid("early", 2, "ohio"));
  deepEqual(returnsAtHome.find(f).figures[TAX], { ohio: { lines: { b: 5, c: 3 }, before: 8, after: 6 }, texas: { lines: { a: 8 }, before: 8, after: 8 } });
  deepEqual(Object.keys(asks(returnsAtHome, f).raised), ["wants-filing--2026-02-28--tax-registration--ohio", "wants-filing--2026-02-28--tax-registration--texas"]);
});
test("a month with no sales still has a return of nothing, and a bill that does not show its tax holds the return up", () => {
  const quiet = factsOf(TEST_NOW, reg("texas"), bill("old", 8, { issue_date: "2026-01-10" }), entry("old", 3, { period: "2026-01", entry_date: "2026-01-12" }), other);
  match(String(asks(returnsAtHome, quiet).raised["wants-filing--2026-02-28--tax-registration--texas"]), /The tax for the period is 0 USD\.$/);
  const unsaid = returnsAtHome.find(factsOf(TEST_NOW, reg("texas"), bill("odd", 0, { tax_total: undefined }), entry("c", 3), other));
  deepEqual([unsaid.wants, unsaid.lacks], [[], ["the tax on the invoice odd"]]);
});
test("a second run asks for nothing, and tax that grew after an agreed return is corrected beside it", () => {
  const f = factsOf(TEST_NOW, reg("texas"), bill("a", 8), entry("c", 3), other), more = factsOf(TEST_NOW, reg("texas"), bill("a", 8), bill("late", 4), entry("c", 3), other), place = placeOf(Request);
  deepEqual(asks(returnsAtHome, withRequests(f, place, raisedBy(returnsAtHome, f))), { raised: {}, updated: {} });
  deepEqual(asks(returnsAtHome, withRequests(more, place, raisedBy(returnsAtHome, f, "approved"))).raised, { "wants-filing--2026-02-28--tax-registration--texas-tax-15": "Correct the texas tax return for 2026-02. The tax for the period is now 15 USD." });
});
test("the average rate is turned round where it is quoted from home, and what counts at home is no more than the tax at home", () => {
  const profit = { tax_scheme: "corporate-income", filing_frequency: "annual", next_due: "2026-06-30" } as const, year = { period_start: "2025-01-01", period_end: "2025-12-31" };
  const f = factsOf(TEST_NOW, reg("home", { ...profit, jurisdiction: "US", rate_percent: 10, nexus: [{ kind: "incorporation", detail: "Formed there" }] }), reg("uk", { ...profit, jurisdiction: "GB", rate_percent: 25 }), other,
    rec(ExchangeRate, { id: "r", base_currency: "USD", quote_currency: "GBP", rate: 0.8, rate_date: "2025-12-31", kind: "average", source: "A bank", ...year }), bill("sold", 0, { issue_date: "2025-05-01" }, 0, "GBP"), bill("at-home", 8, { issue_date: "2025-05-01" }),
    entry("held", 0, { entry_date: "2025-06-01", period: "2025", source: "invoice", source_record: "sold", lines: [{ account: "tax-held-back", debit: money(20, "GBP") }, { account: "receivables", credit: money(20, "GBP") }] }));
  // 100 GBP is 125 USD, on which the tax at home would be 12.5, while 20 GBP held back is 25 USD.
  deepEqual(Object.values(returnsAbroad.find(f).figures), [{ GB: { held_back: 25, counts_at_home: 12.5 } }]);
  match(String(asks(returnsAbroad, f).raised["wants-filing--2025-12-31--tax-registration--uk"]), /The tax for the period is 25 GBP\. That is the rate on what was sold there\./);
});

const strategy = rec(DecisionRecord, { id: "tax-strategy-2026", question: "How?", status: "decided", answer: "plain", candidates: [{ id: "plain", label: "Use plain reliefs", why: "It is safe", proposed_by: { kind: "agent", id: "finance-agent" } }], decided_at: "2026-01-10T10:00:00Z", decided_by: "dana", provenance: { drafted_by: { kind: "agent" }, approved_by: "dana", approved_at: "2026-01-10T10:00:00Z", phase: "beachhead" } });
const forecast = (profit: number, ...steps: readonly (readonly [string, number])[]): Rec => rec(Forecast, { id: "plan", status: "approved", kind: "cash", scenario: "base", period_start: "2026-01-01", period_end: "2026-12-31", currency: "EUR", lines: [{ period: "2026", measure: "taxable profit", amount: money(profit, "EUR") }, ...steps.map(([name, value]) => ({ period: "2026", measure: `taxable profit after: ${name}`, amount: money(value, "EUR") }))] });
const income = reg("income", { tax_scheme: "corporate-income", jurisdiction: "IE", rate_percent: 12.5, filing_frequency: "annual", next_due: "2027-09-23" });
test("a loss is not taxed and leaves nothing to choose, and a step that saves nothing is no option", () => {
  const loss = factsOf(TEST_NOW, strategy, income, forecast(-4000, ["buy a van", -9000]));
  deepEqual([planChoices(loss), taxPlan.find(loss).figures["The tax expected for each tax and place, before and after the steps"]], [[], { income: { before: 0, after: 0 } }]);
  const choice = planChoices(factsOf(TEST_NOW, strategy, income, forecast(8000, ["buy a van", 6000], ["pay a bonus", 7000], ["rename the shop", 8000])))[0];
  deepEqual(choice?.options.map((o) => o.id), ["buy-a-van", "pay-a-bonus", "no-step"]);
  deepEqual([choice?.settled.outcomes?.map((o) => o.projected), choice?.settled.due], [["250 EUR less tax", "125 EUR less tax"], "2027-09-23T00:00:00Z"]);
});
test("the strategy names every place, and what is unclear about one of them holds nothing up", () => {
  const tie = (detail: string) => ({ nexus: [{ kind: "premises" as const, detail }] }), rest = [duty("return"), rec(Product, { id: "bench", name: "Bench", description: "A bench", status: "live", market: { customer: "b2c", segment: "homes", geography: "Texas" } }), rec(Ownership, { updated: "2026-01-05", unit: "shares", classes: [{ id: "common", kind: "common" }], holders: [{ id: "dana", name: "Dana", kind: "founder" }], grants: [{ holder: "dana", class: "common", amount: 100 }] })];
  const f = factsOf(TEST_NOW, reg("texas", tie("A shop")), reg("ohio", { jurisdiction: "US-OH", ...tie("A store") }), income, ...rest), found = taxStrategy.find(f);
  equal(strategyChoices(f)[0]?.settled.question, "How does the business deal with tax in 2026 in US-OH (sales-and-use) and US-TX (sales-and-use)?");
  deepEqual([found.wants.length, found.notes], [1, ["the strategy still has to learn what ties the business to IE, on the tax registration income"]]);
  match(taxStrategy.find(factsOf(TEST_NOW, income, ...rest)).lacks.join(), /what ties the business to IE/);
});
test("each entry with no word on tax is a question of its own, one that was asked is not asked again, and one bill settles its own", () => {
  const sold = (id: string, over: Partial<JournalEntry> = {}): Rec => entry(id, 0, { source: undefined, explanation: "Sold at a fair", memo: `Sale ${id}`, lines: [{ account: "cash", debit: money(50) }, { account: "other-income", credit: money(50) }], ...over });
  const f = factsOf(TEST_NOW, strategy, reg("texas"), duty("return"), sold("fair"), sold("market"), sold("billed", { source: "invoice" }), sold("blank", { explanation: undefined })), found = taxQuestions.find(f);
  const toAsk = (g: typeof f) => ask(taxQuestions, "Ask", { id: "ask", text: "Ask" }).each?.(g).map((x) => x.about);
  deepEqual(toAsk(f), ["tax-question-fair", "tax-question-market"]);
  deepEqual(toAsk(withRequests(f, placeOf(DecisionRecord), [{ id: "tax-question-fair", value: { id: "tax-question-fair", question: "Is it taxed?", status: "open" } }])), ["tax-question-market"]);
  deepEqual(found.figures["The tax each option would cost"], { fair: { taxed: 4, "not-taxed": 0 }, market: { taxed: 4, "not-taxed": 0 } });
  match(found.notes?.[0] ?? "", /the entry does not say.*: blank$/);
});
test("a late return, one still open and a place with a tie and no registration are told apart", () => {
  const filing = (id: string, due: string, on?: string): Rec => rec(Filing, { id, status: "issued", title: id, kind: "tax-return", authority: "An office", obligation: id, period_start: "2026-01-01", period_end: "2026-01-31", due, ...(on ? { filed_on: on, confirmation: "SEEN" } : {}), amount: money(8) });
  const tie = [{ kind: "stock" as const, detail: "Goods kept there" }], late = duty("late", { recurrence: "once", due_date: "2026-02-20", status: "met", evidence: "SEEN" });
  const { figures } = taxWatch.find(factsOf(TEST_NOW, late, duty("open"), filing("late", "2026-02-20", "2026-02-25"), reg("texas", { nexus: tie, obligation: "late" }), reg("ohio", { nexus: tie, jurisdiction: "US-OH", status: "proposed" }), entry("c", 8, { period: "2026-01", entry_date: "2026-01-12" }), paid("p", 8, "texas")));
  deepEqual(figures["Each return due, with what was on time, late or still open"], { late: "late", open: "still open" });
  deepEqual(figures["Places where the business has a tie and no registration in force"], { "US-OH": ["Goods kept there"] });
});
test("two letters are two answers, a letter about a licence is not ours, and one with no day to answer holds up only itself", () => {
  const letter = (id: string, over: Partial<AuthorityNotice> = {}): Rec => rec(AuthorityNotice, { id, status: "open", authority: "Tax office", received_on: "2026-02-27", reference: `REF-${id}`, kind: "information-request", subject: "A question on tax", respond_by: "2026-03-12", ...over });
  const found = lettersToAnswer.find(factsOf(TEST_NOW, letter("one"), letter("two", { respond_by: "2026-03-03" }), letter("undated", { respond_by: undefined }), letter("sign", { authority: "City hall", subject: "Your shop sign" }), letter("done", { status: "closed" })));
  deepEqual([found.wants.map((w) => w.subject?.id), found.figures["Days left to answer"], found.lacks], [["one", "two"], { one: 10, two: 1 }, ["the day the authority notice undated has to be answered by"]]);
});
test("a return is held only against books and payments of its own tax and its own currency", () => {
  const BOOKS = "The difference between each return and the books", tie = { nexus: [{ kind: "stock" as const, detail: "Goods kept there" }] };
  const filing = (id: string, amount = money(8)): Rec => rec(Filing, { id, status: "issued", title: id, kind: "tax-return", authority: "An office", obligation: id, period_start: "2026-01-01", period_end: "2026-01-31", due: "2026-02-20", filed_on: "2026-02-19", confirmation: "SEEN", amount });
  const ended = duty("profit", { recurrence: "once", due_date: "2026-02-20", status: "met", evidence: "SEEN" }), booked = entry("c", 8, { period: "2026-01", entry_date: "2026-01-12" });
  const of = (...more: readonly Rec[]) => taxWatch.find(factsOf(TEST_NOW, ended, booked, ...more)).figures[BOOKS];
  const profit = reg("profit", { tax_scheme: "corporate-income", obligation: "profit", ...tie }), sales = reg("sales", { obligation: "profit", ...tie });
  const settled = (to: string, amount = money(8)): Rec => rec(Payment, { id: `for-${to}`, status: "fulfilled", direction: "outgoing", amount, value_date: "2026-02-19", tax_period: { tax_registration: to, period_start: "2026-01-01", period_end: "2026-01-31" } });
  deepEqual(of(profit, filing("profit"), settled("profit")), { profit: { from_books: null, from_paid: 0 } });
  deepEqual(of(sales, filing("profit"), settled("sales")), { profit: { from_books: 0, from_paid: 0 } });
  deepEqual(of(sales, filing("profit", money(8, "EUR")), settled("sales")), { profit: { from_books: null, from_paid: null } });
  deepEqual(of(reg("other", tie), filing("profit"), filing("second"), settled("other")), { profit: { from_books: null, from_paid: null }, second: { from_books: null, from_paid: null } });
});
