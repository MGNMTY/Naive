// 9.3.2.8: the trial balance for February. A balance on the debit side is above zero and one on the credit side is below.
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { type Example, type Rec, rec } from "../what-an-activity-writes.ts";

const BALANCES = "Each account's balance, before and after adjustments", TOTALS = "The two column totals, and whether they agree", ODD = "Accounts whose balance is on the unexpected side";
const usd = (value: number) => ({ value, currency: "USD" });
const entry = (id: string, source: "invoice" | "payment" | "adjustment", from: string, to: string, amount: number, other = amount): Rec =>
  rec(JournalEntry, { id, status: "issued", entry_date: "2026-02-10", period: "2026-02", source, lines: [{ account: from, debit: usd(amount) }, { account: to, credit: usd(other) }] });
const account = (id: string, code: string, account_type: "asset" | "liability" | "income" | "expense", normal_balance: "debit" | "credit"): Rec =>
  rec(LedgerAccount, { id, status: "active", code, name: `Account ${id}`, account_type, normal_balance });
const both = (v: number) => ({ before: v, after: v });
const cash = both(-100), sales = both(-200);
/** Cash took in 200 and paid out 300, so it stands on the wrong side, and 50 of rent was added at the month end. */
const right = { [BALANCES]: { "test-cash": cash, "test-accrued": { before: 0, after: -50 }, "test-sales": sales, "test-rent": { before: 300, after: 350 } }, [TOTALS]: { debit: 350, credit: 350, agree: true }, [ODD]: ["test-cash"] };

export const example: Example = {
  business: [
    account("test-cash", "1000", "asset", "debit"), account("test-accrued", "2100", "liability", "credit"), account("test-sales", "4000", "income", "credit"), account("test-rent", "6000", "expense", "debit"),
    entry("test-sale", "invoice", "test-cash", "test-sales", 200), entry("test-rent-paid", "payment", "test-rent", "test-cash", 300), entry("test-rent-owed", "adjustment", "test-rent", "test-accrued", 50),
  ],
  then: { leaves: [], says: right },
  missing: [{ input: JournalEntry, set: null }, { input: LedgerAccount, set: null }],
  notGoodEnough: [
    { input: JournalEntry, set: { lines: [{ account: "test-cash", debit: usd(100) }, { account: "test-sales", credit: usd(90) }] }, when: "the two sides of an entry differ" },
    { input: LedgerAccount, set: { normal_balance: undefined }, when: "an account does not say its usual side" },
  ],
  changed: [
    { input: JournalEntry, set: { source: "adjustment" }, then: { leaves: [], says: { ...right, [BALANCES]: { "test-cash": { before: 0, after: -100 }, "test-accrued": { before: 0, after: -50 }, "test-sales": { before: 0, after: -200 }, "test-rent": { before: 0, after: 350 } } } } },
    { input: LedgerAccount, set: { normal_balance: "credit" }, then: { leaves: [], says: { ...right, [ODD]: ["test-rent"] } } },
  ],
  takenBack: [
    { input: JournalEntry, set: { status: "void" }, then: { leaves: [], says: { [BALANCES]: { "test-cash": both(0), "test-accrued": both(0), "test-sales": both(0), "test-rent": both(0) }, [TOTALS]: { debit: 0, credit: 0, agree: true }, [ODD]: [] } } },
    { input: LedgerAccount, set: { status: "retired" }, then: { leaves: [], says: right } },
  ],
};
