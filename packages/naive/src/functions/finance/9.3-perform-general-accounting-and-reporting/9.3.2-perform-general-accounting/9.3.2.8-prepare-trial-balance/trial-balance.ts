// 9.3.2.8: what every account stands at when the last month ended, whether the two columns agree, and which accounts look wrong.
// Above zero is the debit side and below zero is the credit side.
import type { Facts } from "../../../../../engine/program/program.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { listed, sum, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";
import { booked, cannotBeAdded, debitOf, lastMonth, monthOf, type Entry } from "../../../the-books.ts";

type Account = Kept<LedgerAccount>;
/** A balance runs from the first entry, so everything up to the end of the month counts. */
const upToNow = (f: Facts): readonly Entry[] => booked(f).filter((e) => monthOf(e) <= lastMonth(f.today));
const balanceOf = (entries: readonly Entry[], account: Account): number => sum(entries.flatMap((e) => e.value.lines.filter((l) => l.account === account.id).map(debitOf)));
const isAdjustment = (f: Facts, e: Entry): boolean => e.value.source === "adjustment" && monthOf(e) === lastMonth(f.today);
/** A retired account stays on the list only while it holds something. */
const accountsOf = (f: Facts): readonly Account[] => kept(f, LedgerAccount).filter((a) => a.value.status !== "retired" || balanceOf(upToNow(f), a) !== 0);

export const booksToBalance = goodEnough({
  says: "every journal-entry balances on accounts that are listed, and every ledger-account says its usual side", needs: [JournalEntry, LedgerAccount],
  lacking: (f) => [...cannotBeAdded(upToNow(f), f), ...accountsOf(f).filter((a) => !a.value.normal_balance).map((a) => `the usual side of ledger-account ${a.id}`)],
});
export const trialBalance = (f: Facts): Figures => {
  const entries = upToNow(f), before = entries.filter((e) => !isAdjustment(f, e)), accounts = accountsOf(f), balances = accounts.map((a) => ({ a, after: balanceOf(entries, a) }));
  const debit = sum(balances.map((b) => Math.max(b.after, 0))), credit = sum(balances.map((b) => Math.max(-b.after, 0)));
  return {
    "Each account's balance, before and after adjustments": Object.fromEntries(balances.map(({ a, after }) => [a.id, { before: balanceOf(before, a), after }])),
    "The two column totals, and whether they agree": { debit, credit, agree: debit === credit },
    "Accounts whose balance is on the unexpected side": balances.filter(({ a, after }) => a.value.normal_balance === "debit" ? after < 0 : after > 0).map(({ a }) => a.id),
  };
};
/** What a reader has to know about the balance: the month it closes, what is not in it, and what should be cleared. */
export const besideTheBalance = (f: Facts): readonly string[] => {
  const drafts = kept(f, JournalEntry).filter((e) => (e.value.status ?? "draft") === "draft" && monthOf(e) <= lastMonth(f.today)).map((e) => e.id), retired = accountsOf(f).filter((a) => a.value.status === "retired").map((a) => a.id);
  return [`the balance is as ${lastMonth(f.today)} ended`, ...(drafts.length ? [`not booked yet, so not counted: ${listed(drafts)}`] : []), ...(retired.length ? [`retired and still holding a balance to clear: ${listed(retired)}`] : [])];
};
