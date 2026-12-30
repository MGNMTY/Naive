// Treasury's activities (9.7) on businesses that are not the ones their examples hold: two of the main record, two
// currencies, none at all, a second run, and one odd record among good ones. Every name and figure is made up.
//
//   node packages/naive/src/functions/finance/9.7-manage-treasury-operations/9.7-programs-test.ts
import { test } from "node:test";
import { deepEqual, equal, match, ok } from "node:assert/strict";
import type { Facts, GenerateTask } from "../../../engine/program/program.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Investor } from "../../../records/types/investor.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { draft, redraft } from "../asks-for-records.ts";
import { ask, askAgain, type Inquiry } from "../open-questions.ts";
import { asks, factsOf, raisedBy } from "../records-for-tests.ts";
import { type Rec, rec } from "../silent-activities/what-an-activity-writes.ts";
import { linkExit, linksWanted } from "./9.7.1-manage-treasury-policies-and-procedures/9.7.1.8-define-treasury-security-requirements/bank-link-rules.ts";
import { timingExit, timingQuestion } from "./9.7.2-manage-cash/9.7.2.5-manage-cash-flows/cash-timing.ts";
import { feesExit, feesQuestions, markBills, talksWanted } from "./9.7.2-manage-cash/9.7.2.8-analyze-negotiate-resolve-and-confirm-bank-fees/bank-fees.ts";
import { statementExit } from "./9.7.3-manage-in-house-bank-accounts/9.7.3.7-provide-account-statements-for-in-house-bank-accounts/in-house-statement.ts";
import { firmQuestions, recordsWanted } from "./9.7.4-manage-debt-and-investment/9.7.4.2-manage-financial-intermediary-relationships/firms.ts";
import { liquidityExit } from "./9.7.4-manage-debt-and-investment/9.7.4.3-manage-liquidity/liquidity.ts";
import { exposureEntry, exposureExit } from "./9.7.4-manage-debt-and-investment/9.7.4.4-manage-issuer-exposure/issuer-exposure.ts";
import { interestEntry, interestExit } from "./9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.2-manage-interest-rate-risk/interest-rate-risk.ts";
import { currencyExit } from "./9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.3-manage-foreign-exchange-risk/currency-position.ts";
import { creditExit } from "./9.7.5-monitor-and-execute-risk-and-hedging-transactions/9.7.5.4-manage-exposure-risk/credit-exposure.ts";
import { periodOf, weekOf } from "./treasury-records.ts";

const facts = (...all: readonly Rec[]): Facts => factsOf("2026-06-15", ...all);
const PROMPT = { id: "test", text: "Write it." };
const says = (f: { readonly why: string }, what: string): unknown => { const line = f.why.split("\n").find((l) => l.startsWith(`${what}: `)); return line === undefined ? undefined : JSON.parse(line.slice(what.length + 2)); };
const money = (value: number, currency = "USD") => ({ value, currency });
/** The questions a model would be asked to word now, by id, and the ones it would be asked to word again. */
const put = (a: Inquiry, f: Facts) => { const to = (t: GenerateTask) => t.each?.(f) ?? []; return { asked: to(ask(a, "ask", PROMPT)), again: to(askAgain(a, "ask again", PROMPT)) }; };

const bank = (id: string, party: string): Rec => rec(MoneyAccount, { id, name: `${id} account`, party });
const cash = (amount: number, currency = "USD"): Rec => { const r = rec(MoneySummary, { source: "records", as_of: "2026-06-15T06:00:00Z", cash: { amount, currency }, note: "Balance" }); return { ...r, id: "_summary" }; };
const bill = (id: string, over: Partial<Invoice>, value = 100, currency = "USD"): Rec =>
  rec(Invoice, { id, direction: "issued", status: "issued", customer: "buyer", issue_date: "2026-05-01", due_date: "2026-07-20", currency, payable_amount: money(value, currency), lines: [{ description: "Work", line_amount: money(value, currency) }], ...over });

test("a period is read as its first and last day, and a week crosses the year where ISO 8601 has it", () => {
  deepEqual([periodOf("2026-W01")?.start, periodOf("2026-02")?.end, periodOf("2026-Q2")?.end, periodOf("next year")], ["2025-12-29", "2026-02-28", "2026-06-30", null]);
  deepEqual([weekOf("2027-01-01").name, weekOf("2026-06-15").start], ["2026-W53", "2026-06-15"]);
});

test("9.7.1.8 asks once for each account whose bank is known, and names the one it left out", () => {
  const accounts = [bank("main", "first-bank"), bank("savings", "second-bank"), rec(MoneyAccount, { id: "till", name: "Till" }), cash(0)];
  const words = (f: Facts) => [draft, redraft].map((t) => t(linksWanted, Connection, "ask", PROMPT).each?.(f) ?? []), [asked = []] = words(facts(...accounts));
  deepEqual(asked.map((b) => b.about), ["wants-connection--money-account--main", "wants-connection--money-account--savings"]);
  const raised = asked.map((b, n) => rec(Request, { id: b.about ?? "", wants: "connection", from: "9.7.1.8", raised: "2026-06-15", status: "requested", basis: [["main"], ["savings"]][n] ?? [], about: `${["main", "savings"][n]} account: two people see every payment` }));
  const again = facts(...accounts, ...raised);
  deepEqual([words(again), linkExit.check(again).ok], [[[], []], true]);
  match(linkExit.check(again).why, /nothing says which bank holds it: Till/);
});

const duty = rec(Obligation, { id: "sales-tax", title: "Sales tax", kind: "tax", authority: "Tax office", basis: "Tax rule", recurrence: "monthly", due_date: "2026-06-30", prep_days: 5, owner: "founder", status: "upcoming" });
test("9.7.2.5 with no forecast goes by the bills, never counts euros as dollars, and names no short week when cash lasts", () => {
  const owed = bill("wood", { direction: "received", customer: undefined, supplier: "wood-yard", due_date: "2026-06-19" }, 900), euros = bill("euro-sale", { due_date: "2026-07-01" }, 5000, "EUR");
  const late = bill("late-sale", { due_date: "2026-06-01" }, 700), pays = rec(Payment, { id: "rent", direction: "outgoing", kind: "payment", status: "approved", amount: money(10), requested_execution_date: "2026-07-01" });
  const f = facts(cash(50000), owed, euros, late, pays, duty), [brief] = put(timingQuestion, f).asked;
  equal(brief?.about, "cash-2026-w25");
  deepEqual(brief?.inputs["choices"], [{ id: "chase-late-sale", label: "Ask buyer to pay 700 USD now, which was due on 2026-06-01" }]);
  const plenty = timingExit(facts(cash(500000), owed, euros, late, pays, duty));
  ok(plenty.ok);
  deepEqual(says(plenty, "What is still owed on each bill"), { EUR: { "euro-sale": 5000 }, USD: { "late-sale": 700, wood: 900 } });
  equal(says(plenty, "The week cash runs short, and by how much"), undefined);
});
test("9.7.2.5 takes only the whys from the model, refuses reasons that leave out a duty, and keeps a choice a person added", () => {
  const late = bill("late-sale", { due_date: "2026-06-01" }, 700), wood = bill("wood", { direction: "received", customer: undefined, supplier: "wood-yard", due_date: "2026-06-19" }, 900);
  const tax: Rec = { ...duty, value: { ...duty.value, due_date: "2026-06-20" } }, f = facts(cash(50000), wood, late, tax), t = ask(timingQuestion, "ask", PROMPT), [brief] = put(timingQuestion, f).asked;
  const drafted = (reason: string): Rec => {
    const r = t.finish?.({ id: "cash-2026-w25", value: { ...brief?.fixed, candidates: [{ id: "chase-late-sale", why: "The buyer is late already." }], reasons: [{ claim: reason, kind: "against" }] } }, f, []);
    return { record: DecisionRecord, id: "cash-2026-w25", value: r?.value ?? {} };
  };
  const good = drafted("Sales tax is due on 2026-06-20 and may not be late."), label = "Ask buyer to pay 700 USD now, which was due on 2026-06-01";
  deepEqual(good.value["candidates"], [{ id: "chase-late-sale", label, why: "The buyer is late already.", proposed_by: { kind: "agent" } }]);
  equal(t.refuse?.(good, f, []), null);
  match(t.refuse?.(drafted("Wait a week."), f, []) ?? "", /does not say "Sales tax"/);
  const own = { id: "sell-van", label: "Sell the van for 4000 USD", proposed_by: { kind: "person" as const, id: "founder" } };
  const added = { ...good, value: { ...good.value, candidates: [...good.value["candidates"] as object[], own] } };
  deepEqual(put(timingQuestion, facts(cash(50000), wood, late, tax, added)), { asked: [], again: [] }, "a person's choice makes no question old");
  deepEqual(put(timingQuestion, facts(cash(40000), wood, late, tax, added)).again.map((b) => b.about), ["cash-2026-w25"]);
});
test("9.7.2.5 reads a balance in yen as whole yen", () => {
  const f = facts(cash(50000, "JPY"), bill("rent", { direction: "received", customer: undefined, supplier: "landlord", due_date: "2026-06-18" }, 60000, "JPY"), duty);
  match(String(put(timingQuestion, f).asked[0]?.fixed?.["question"]), /^Cash runs 10000 JPY short in 2026-W25/);
});

const charge = (description: string, quantity: number, price: number) => ({ description, quantity, unit_price: money(price), line_amount: money(quantity * price) });
const feeBill = (id: string, supplier: string, lines: readonly ReturnType<typeof charge>[]): Rec => bill(id, { direction: "received", customer: undefined, supplier, issue_date: "2026-05-31", lines: [lines[0] ?? charge("None", 0, 0), ...lines.slice(1)] }, lines.reduce((n, l) => n + l.line_amount.value, 0));
test("9.7.2.8 opens a question only for the bill with a fault, and a second run changes nothing", () => {
  const prices = rec(Quote, { id: "prices", direction: "received", status: "issued", supplier: "first-bank", party: "first-bank", issue_date: "2026-01-01", valid_until: "2026-12-31", lines: [{ id: "fee", description: "Monthly account fee", quantity: 1, unit_price: money(12) }] });
  const business = [bank("main", "first-bank"), bank("savings", "second-bank"), prices, feeBill("dear", "first-bank", [charge("Monthly account fee", 1, 15)]), feeBill("plain", "second-bank", [charge("Monthly account fee", 1, 9)]), bill("wood", { direction: "received", customer: undefined, supplier: "wood-yard" })];
  const f = facts(...business);
  const { asked } = put(feesQuestions, f), [marked, ...more] = markBills(f), [talk, ...others] = raisedBy(talksWanted, f);
  deepEqual([asked.map((b) => b.about), talk?.id, others, marked?.id, more], [["bank-fees-dear"], "wants-interaction--invoice--dear", [], "dear", []]);
  const after = facts(...business.filter((r) => r.id !== "dear"), { record: Invoice, id: "dear", value: marked?.value ?? {} }, { record: Request, id: "wants-interaction--invoice--dear", value: talk?.value ?? {} },
    rec(DecisionRecord, { id: "bank-fees-dear", status: "open", question: String(asked[0]?.fixed?.["question"]), reasons: [{ claim: "Monthly account fee: 15 USD charged and 12 USD agreed", kind: "against" }] }));
  deepEqual([put(feesQuestions, after), asks(talksWanted, after), markBills(after), feesExit(after).ok], [{ asked: [], again: [] }, { raised: {}, updated: {} }, [], true]);
  deepEqual(says(feesExit(after), "What the bank should have charged"), { dear: 12 });
});

const ledger = (id: string, account_type: "asset" | "liability" | "expense", money_account?: string): Rec => rec(LedgerAccount, { id, status: "active", code: id.slice(-4), name: id, account_type, ...(money_account ? { money_account } : {}) });
const entry = (id: string, entry_date: string, debit: string, credit: string, amount: ReturnType<typeof money>, source: "payment" | "opening-balance" = "opening-balance"): Rec =>
  rec(JournalEntry, { id, status: "settled", entry_date, source, memo: id, lines: [{ account: debit, debit: amount }, { account: credit, credit: amount }] });
test("9.7.3.7 states each subsidiary's account in its own currency, and holds back only the one that does not agree", () => {
  const f = facts(bank("north", "north-company"), bank("south", "south-company"), bank("east", "east-company"), bank("main", "first-bank"), ledger("ledger-1000", "asset", "main"), ledger("ledger-2001", "liability", "north"), ledger("ledger-2002", "liability", "south"), ledger("ledger-2003", "liability", "east"),
    entry("north-opens", "2026-04-30", "ledger-1000", "ledger-2001", money(400)), entry("south-opens", "2026-05-31", "ledger-1000", "ledger-2002", money(90, "EUR")), entry("june", "2026-06-02", "ledger-1000", "ledger-2001", money(5)),
    rec(Payment, { id: "stray", direction: "incoming", kind: "payment", status: "fulfilled", amount: money(20), money_account: "east", value_date: "2026-05-09" }));
  const out = statementExit(f);
  deepEqual(says(out, "The balance at the start and at the end of last month, credits less debits"), { north: { start: 400, end: 400 }, south: { start: 0, end: 90 } });
  match(out.why, /No statement for east: its payments and its entries do not agree/);
});

test("9.7.4.2 asks about each firm with a register number that a loan names, by its own record or the investor's, and about no customer", () => {
  const firm = (id: string, number?: string): Rec => rec(Party, { id, kind: "organization", name: `${id} plc`, ...(number ? { identifiers: [{ scheme: "register", value: number }] } : {}) });
  const f = facts(firm("lender", "77"), firm("broker", "88"), firm("customer", "99"), firm("unknown"), rec(Investor, { id: "broker-file", name: "broker plc", type: "debt-provider", stage: "identified", party: "broker" }),
    rec(Raise, { id: "loan", title: "Loan", status: "open", ask: { instrument: "debt", amount: 5000, currency: "USD" }, milestone: "A second workshop", targets: [{ investor: "lender", status: "to-contact" }, { investor: "broker-file", status: "to-contact" }, { investor: "unknown", status: "to-contact" }] }));
  deepEqual([put(firmQuestions, f).asked.map((b) => b.about), Object.keys(asks(recordsWanted, f).raised)], [["firm-lender", "firm-broker"], ["wants-partner--party--lender", "wants-partner--party--broker"]]);
});

const instrument = (id: string, over: Partial<FinancialInstrument>): Rec => rec(FinancialInstrument, { id, status: "active", kind: "investment", counterparty: "first-bank", ...over });
test("9.7.4.3 with nothing but cash says what can be reached and that no least was agreed", () => {
  const out = liquidityExit(facts(cash(12345), instrument("euro-bond", { principal: money(900, "EUR"), days_to_cash: 2 })));
  deepEqual(says(out, "Cash that could be reached today, within a week and within a month"), { today: 123.45, week: 123.45, month: 123.45 });
  match(out.why, /cash is in USD: euro-bond/);
  match(out.why, /No least amount of cash to keep has been agreed/);
});

test("9.7.4.4 keeps two currencies apart, takes one legal entity as one borrower, and takes none invested as an answer", () => {
  const f = facts(instrument("a", { principal: money(300), counterparty_lei: "5493001KJTIIGC8Y1R12" }), instrument("b", { principal: money(100), counterparty: "first bank of the north", counterparty_lei: "5493001KJTIIGC8Y1R12" }), instrument("c", { principal: money(100), counterparty: "other-bank" }), instrument("d", { principal: money(50, "EUR") }));
  deepEqual(says(exposureExit(f), "How much is held with each borrower, and its share of everything invested"), { EUR: { "first-bank": { held: 50, share: 1 } }, USD: { "first-bank": { held: 400, share: 0.8 }, "other-bank": { held: 100, share: 0.2 } } });
  const none = facts(instrument("card", { kind: "credit-card" }));
  ok(exposureEntry.holds(none));
  deepEqual(says(exposureExit(none), "How much is held with each borrower, and its share of everything invested"), {});
});

test("9.7.5.2 costs nothing on fixed loans, and counts a loan that does not say as moving", () => {
  const fixed = instrument("fixed", { kind: "loan", principal: money(8000), rate_basis: "fixed", maturity_date: "2028-01-01" }), silent = instrument("silent", { kind: "loan", principal: money(2000), maturity_date: "2027-01-01" });
  const rise = "What a one point rise in rates would cost in a year after cover, today and once the borrowing expected is added";
  deepEqual([says(interestExit(facts(fixed)), rise), says(interestExit(facts(fixed, silent)), rise)], [{ today: 0 }, { today: 20 }]);
  deepEqual(says(interestExit(facts(fixed, silent)), "What falls due each year"), { 2027: 2000, 2028: 8000 });
  equal(interestEntry.holds(facts(silent)), false);
});

test("9.7.5.3 gives each currency its own figures, whichever way round its rate is written", () => {
  const rate = (id: string, base_currency: string, quote_currency: string, value: number): Rec => rec(ExchangeRate, { id, base_currency, quote_currency, rate: value, rate_date: "2026-06-12", kind: "closing", source: "Rate sheet" });
  const f = facts(ledger("ledger-1200", "asset"), ledger("ledger-2000", "liability"), ledger("ledger-5000", "expense"), rate("euro", "EUR", "USD", 1.2), rate("franc", "CHF", "USD", 1.1), rate("yen", "USD", "JPY", 100),
    entry("yen-bill", "2026-06-01", "ledger-5000", "ledger-2000", money(50000, "JPY")), entry("euro-loan", "2026-06-02", "ledger-1200", "ledger-2000", money(70, "EUR")), entry("franc-bill", "2026-06-03", "ledger-5000", "ledger-2000", money(30, "CHF")));
  const out = currencyExit(f);
  deepEqual(says(out, "What is held less what is owed in each foreign currency after cover"), { CHF: -30, EUR: 0, JPY: -50000 });
  deepEqual(says(out, "What a ten percent move in each rate would cost, with the sales and costs expected"), { CHF: 3.3, EUR: 0, JPY: 50 });
});

test("9.7.5.4 keeps customers and currencies apart, takes off a credit note, and owes nothing on a settled bill", () => {
  const f = facts(bill("one", { due_date: "2026-06-01" }, 300), bill("two", { customer: "shop" }, 80, "EUR"), bill("paid", { status: "settled" }, 999),
    bill("back", { kind: "credit-note", original_invoice: "one" }, 50), bill("nobody", { customer: undefined }, 10), rec(Contract, { id: "supply", status: "issued", title: "Supply of wood", counterparty: "buyer", contract_type: "other" }));
  const out = creditExit(f);
  deepEqual(says(out, "What each customer owes now, and how much of it is late"), { EUR: { shop: { owed: 80, late: 0 } }, USD: { buyer: { owed: 250, late: 250 } } });
  match(out.why, /the bill names no customer: nobody/);
  match(out.why, /No credit was agreed for buyer, shop/);
});
