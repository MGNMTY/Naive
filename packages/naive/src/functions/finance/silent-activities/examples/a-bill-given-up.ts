// The write-off that the examples of 9.2 share. In the business it takes an old bill off the books and leaves the bills of
// the example alone. The example then names one of its own bills in it, and less is owed on that one.
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { type InState, type Rec, type Result, rec } from "../what-an-activity-writes.ts";

const OFF = 500;
const usd = { value: OFF, currency: "USD" };
/** What the entry takes off the bill it names. */
export const GIVEN_UP = OFF;
/** An entry of the day before that gives up `GIVEN_UP` on an old bill. A correction of the books is no loss. */
export const givenUp = (customer: string, more: Partial<JournalEntry> = {}): Rec => rec(JournalEntry, {
  id: "test-write-off", status: "issued", entry_date: "2026-03-01", period: "2026-03", source: "adjustment", source_record: "test-old-bill",
  lines: [{ account: "test-bad-debts", debit: usd }, { account: "test-receivables", customer, credit: usd }], ...more,
});
/** The four states of that entry: it changes nothing until it names a bill of the example. */
export const givenUpOn = (bill: string, whole: Result, less: Result): { readonly missing: InState; readonly notGoodEnough: InState & { readonly when: string }; readonly changed: InState & { readonly then: Result }; readonly takenBack: InState } => ({
  missing: { input: JournalEntry, set: null, then: whole },
  notGoodEnough: { input: JournalEntry, set: { source_record: undefined }, when: "the entry does not say which bill was given up", then: whole },
  changed: { input: JournalEntry, set: { source_record: bill }, then: less },
  takenBack: { input: JournalEntry, set: { status: "void" }, then: whole },
});
