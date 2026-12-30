// 9.7.3.7: one subsidiary's account with its parent in February. It opened with 1000, took in 500, earned 6 and paid a fee
// of 2, and one payment out is approved and not yet settled. Nothing is stored.
import { Contract } from "../../../../records/types/contract.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { type Example, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const BALANCE = "The balance at the start and at the end of last month, credits less debits", ADDED = "The interest and fees added last month";
const OPEN = "Payments sent and not yet settled", MISTAKE = "What the agreement says about questioning a mistake";
const usd = (value: number) => ({ value, currency: "USD" });
/** An entry on the subsidiary's account. A positive amount is in its favour. */
const entry = (id: string, entry_date: string, source: "opening-balance" | "payment" | "adjustment", other: string, amount: number): Rec => {
  const size = usd(Math.abs(amount)), ours = "test-ledger-in-house";
  return rec(JournalEntry, { id, status: "settled", entry_date, source, memo: `Test entry for ${id}`, lines: amount > 0 ? [{ account: other, debit: size }, { account: ours, credit: size }] : [{ account: ours, debit: size }, { account: other, credit: size }] });
};
const business = [
  rec(MoneyAccount, { id: "test-in-house", name: "Test in-house account", party: "test-subsidiary" }),
  rec(LedgerAccount, { id: "test-ledger-in-house", status: "active", code: "2100", name: "Test owed to the subsidiary", account_type: "liability", money_account: "test-in-house" }),
  rec(Payment, { id: "test-receipt", direction: "incoming", kind: "payment", status: "fulfilled", amount: usd(500), money_account: "test-in-house", value_date: "2026-02-10", remittance_information: "Test sale" }),
  rec(Payment, { id: "test-sent", direction: "outgoing", kind: "payment", status: "approved", amount: usd(800), money_account: "test-in-house", requested_execution_date: "2026-03-03", remittance_information: "Test supplies" }),
  entry("test-opening", "2026-01-31", "opening-balance", "test-ledger-equity", 1000),
  entry("test-received", "2026-02-10", "payment", "test-ledger-bank", 500),
  entry("test-interest", "2026-02-28", "adjustment", "test-ledger-interest", 6),
  entry("test-fee", "2026-02-28", "adjustment", "test-ledger-fees", -2),
  rec(Contract, { id: "test-account-agreement", status: "issued", title: "Test in-house account agreement", counterparty: "test-subsidiary", contract_type: "other", terms: [{ id: "query", kind: "permission", text: "The test subsidiary has 30 days to question a mistake.", on: "them" }] }),
];
const first: Result = { leaves: [], says: {
  [BALANCE]: { "test-in-house": { start: 1000, end: 1504 } }, [ADDED]: { "test-interest": 6, "test-fee": -2 },
  [OPEN]: { "test-sent": 800 }, [MISTAKE]: { "test-account-agreement": "The test subsidiary has 30 days to question a mistake." },
} };
const but = (says: Result["says"]): Result => ({ leaves: [], says: { ...first.says, ...says } });

export const example: Example = {
  business,
  then: first,
  missing: [
    { input: MoneyAccount, set: null }, { input: LedgerAccount, set: null }, { input: Payment, set: null }, { input: JournalEntry, set: null },
    { input: Contract, set: null, then: but({ [MISTAKE]: null }) },
  ],
  notGoodEnough: [
    { input: MoneyAccount, set: { party: undefined }, when: "nobody is named as the account's owner" },
    { input: LedgerAccount, set: { money_account: undefined }, when: "the ledger account names no in-house account" },
    { input: Payment, set: { value_date: undefined }, when: "a settled payment has no date" },
    { input: JournalEntry, set: { lines: [{ account: "test-ledger-bank", debit: usd(450) }, { account: "test-ledger-in-house", credit: usd(450) }] }, when: "the books say 450 came in and the payment says 500" },
    { input: Contract, set: { terms: undefined }, when: "the agreement has no terms", then: but({ [MISTAKE]: null }) },
  ],
  changed: [
    { input: MoneyAccount, set: { name: "Test in-house account, renamed" }, then: first },
    { input: LedgerAccount, set: { name: "Test owed to the subsidiary, renamed" }, then: first },
    { input: Payment, set: { amount: usd(500) }, then: but({ [OPEN]: { "test-sent": 500 } }) },
    // The books are dated again, so the opening amount now arrives inside the month.
    { input: JournalEntry, set: { entry_date: "2026-02-10" }, then: but({ [BALANCE]: { "test-in-house": { start: 0, end: 1504 } } }) },
    { input: Contract, set: { terms: [{ id: "query", kind: "permission", text: "The test subsidiary has 60 days to question a mistake.", on: "them" }] }, then: but({ [MISTAKE]: { "test-account-agreement": "The test subsidiary has 60 days to question a mistake." } }) },
  ],
  takenBack: [
    { input: MoneyAccount, set: null },
    { input: LedgerAccount, set: { status: "retired" } },
    { input: Payment, set: { returned: { on: "2026-02-25", reason: "The test bank sent it back" } } },
    { input: JournalEntry, set: { status: "void" } },
    { input: Contract, set: { status: "void" }, then: but({ [MISTAKE]: null }) },
  ],
};
