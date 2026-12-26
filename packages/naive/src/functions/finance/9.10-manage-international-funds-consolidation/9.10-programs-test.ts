// The rules of 9.10 on businesses that are not the worked example: a British business that owes dollars and is owed euros
// and yen, a rate written down the other way round, cover for money that goes out, and a business with one currency.
// Every figure expected here was worked out by hand.
//   node packages/naive/src/functions/finance/9.10-manage-international-funds-consolidation/9.10-programs-test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { notPut } from "../open-questions.ts";
import { factsOf, money, policyOf, saidBy, waitsFor } from "../records-for-tests.ts";
import { rec } from "../silent-activities/example.ts";
import { cashHeld, costOfABadMove, coverQuestions, hasOneCurrency, openPositions, positions, reasonsWithKinds } from "./9.10.3-monitor-currency-exposure-hedge-currency/currency-position.ts";
import { program } from "./9.10.3-monitor-currency-exposure-hedge-currency/program.ts";

const TODAY = "2026-03-02", usd = money("USD"), eur = money("EUR"), gbp = money("GBP");
const bill = (id: string, direction: "issued" | "received", amount: { value: number; currency: string }, more: Partial<Invoice> = {}) => rec(Invoice, { id, direction, status: "issued", issue_date: "2026-02-01", due_date: "2026-05-01", currency: amount.currency, payable_amount: amount, lines: [{ description: "Goods", line_amount: amount }], ...more });
const rate = (id: string, base_currency: string, quote_currency: string, value: number, more: Partial<ExchangeRate> = {}) => rec(ExchangeRate, { id, base_currency, quote_currency, rate: value, rate_date: "2026-03-01", kind: "spot", source: "Central bank", ...more });
const cash = [rec(LedgerAccount, { id: "dollars", status: "active", code: "1010", name: "Dollar account", account_type: "asset", currency: "USD", money_account: "dollar-bank" }), rec(JournalEntry, { id: "in", status: "issued", entry_date: "2026-02-01", source: "bank-statement", lines: [{ account: "dollars", debit: usd(1000) }, { account: "sales", credit: usd(1000) }] }), rec(JournalEntry, { id: "gone", status: "void", entry_date: "2026-02-01", source: "bank-statement", lines: [{ account: "dollars", debit: usd(7777) }, { account: "sales", credit: usd(7777) }] })];
const forward = (more: Partial<FinancialInstrument> = {}) => rec(FinancialInstrument, { id: "buy-dollars", status: "active", kind: "hedge", derivative_type: "forward", counterparty: "bank", principal: usd(4000), maturity_date: "2026-05-01", contract_rate: { base_currency: "GBP", quote_currency: "USD", rate: 1.2 }, ...more });
const treasury = (most: number) => rec(Policy, policyOf("treasury", "treasury", [{ id: "any", name: "Any one currency", amount: gbp(most) }, { id: "move", name: "Size of the move to test", text: "20 percent" }]));
const paid = rec(Payment, { id: "part", direction: "outgoing", kind: "payment", status: "fulfilled", invoice: "steel", method: "transfer", amount: usd(1000), value_date: "2026-02-20" });
const business = [...cash, paid, bill("steel", "received", usd(11000)), bill("fair", "issued", eur(500)), bill("refund", "issued", eur(100), { kind: "credit-note" }), rate("gbp-usd", "GBP", "USD", 1.25), rate("eur-gbp", "EUR", "GBP", 0.8), rate("budget", "EUR", "GBP", 0.5, { kind: "budget", rate_date: "2026-03-02" })];

test("money owed goes below nought, cover for it brings it back, and a rate is read either way round", () => {
  const f = factsOf(TODAY, ...business, forward(), treasury(1000)), { ready, waits } = positions(f);
  assert.deepEqual(waits, []);
  assert.deepEqual(cashHeld(f), { USD: 1000 }, "an entry that was struck out holds no cash");
  // 1000 of cash less 10000 still owed is 9000 short. The deal buys 4000, so 5000 USD is open, at 1.25 to the pound.
  assert.deepEqual(openPositions(ready), { EUR: 320, USD: -4000 });
  assert.deepEqual(costOfABadMove(f, ready), { EUR: 64, USD: 800 });
  const [question, ...others] = coverQuestions(f);
  assert.equal(others.length, 0, "the euros are within what the policy allows");
  assert.deepEqual(question?.settled.options, ["Cover 3000 GBP of it, which leaves the 1000 GBP the policy allows", "Cover all 4000 GBP of it", "Cover nothing and carry the risk"]);
});

test("a deal at a worse rate speaks against cover, whichever way the money goes", () => {
  const kind = (contract: number): string | undefined => {
    const f = factsOf(TODAY, ...business, forward({ contract_rate: { base_currency: "GBP", quote_currency: "USD", rate: contract } }), treasury(1000));
    return reasonsWithKinds(f, { id: "cover-usd-2026-03-02", status: "open", question: "", reasons: [{ claim: "The deal", kind: "context", citations: [{ ref: "finance/instruments/buy-dollars.json" }] }] })?.[0]?.kind;
  };
  assert.equal(kind(1.2), "against", "1.20 dollars for a pound buys fewer than the 1.25 of today");
  assert.equal(kind(1.3), "for");
});

test("an answer holds until the day it was to be covered by, and then the question is put again", () => {
  const answered = (due: string) => rec(DecisionRecord, { id: "cover-usd-2026-02-01", question: "How much of our open USD do we cover?", status: "decided", answer: "Cover nothing and carry the risk", due: `${due}T00:00:00Z` });
  const left = (due: string): readonly string[] => notPut(coverQuestions(factsOf(TODAY, ...business, forward(), treasury(1000), answered(due))));
  assert.deepEqual(left("2026-05-01"), []);
  assert.deepEqual(left("2026-03-01"), ["cover-usd-2026-03-02 is not asked yet"]);
});

test("a currency with no rate waits, and the others are still worked out", () => {
  const { ready, waits } = positions(factsOf(TODAY, ...business, bill("tokyo", "issued", { value: 90000, currency: "JPY" }), forward(), treasury(1000)));
  assert.deepEqual(waits, ["there is no exchange rate from JPY to GBP"]);
  assert.deepEqual(ready.map((p) => p.cur), ["EUR", "USD"]);
});

test("a business with one currency is asked for no rate and no cover, and one with no records says what it waits for", () => {
  const home = factsOf(TODAY, bill("a", "issued", gbp(10)), bill("b", "received", gbp(4)));
  assert.equal(hasOneCurrency(home), true);
  assert.equal(waitsFor(program, "9.10.3.N1", home), "");
  assert.match(saidBy(program, "9.10.3.N1", home).why, /one currency/);
  assert.match(waitsFor(program, "9.10.3.N1", factsOf(TODAY)), /there is no invoice/);
});
