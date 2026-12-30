// How Finance reads the books: which entries count, the month each falls in, and what an account or a unit moved by.
import type { Facts } from "../../engine/program/program.ts";
import { JournalEntry } from "../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../records/types/ledger-account.record.ts";
import { rounded, sum } from "./figures-and-words.ts";
import { kept, type Kept } from "./records-of-a-run.ts";

export type Line = JournalEntry["lines"][number];
export type Entry = Kept<JournalEntry>;
/** An entry that stands in the books. A draft is not booked yet, and a void or disputed one does not count. */
export const isBooked = (e: Entry): boolean => e.value.status === "issued" || e.value.status === "settled";
export const booked = (f: Facts): readonly Entry[] => kept(f, JournalEntry).filter(isBooked);
/** The month an entry falls in. A period given only as a year says less than the entry's own date. */
export const monthOf = (e: Entry): string => /^\d{4}-\d\d$/.test(e.value.period ?? "") ? e.value.period ?? "" : e.value.entry_date.slice(0, 7);
/** What a line adds on the debit side. One on the credit side is below zero. */
export const debitOf = (l: Line): number => (l.debit?.value ?? 0) - (l.credit?.value ?? 0);
export const linesOfAll = (entries: readonly Entry[]): readonly Line[] => entries.flatMap((e) => e.value.lines);
const currencyOf = (l: Line): string | undefined => l.debit?.currency ?? l.credit?.currency;

/** The currencies lines are booked in. */
export const currenciesIn = (lines: readonly Line[]): readonly string[] => [...new Set(lines.flatMap((l) => currencyOf(l) ?? []))];

/** What stops the entries from being added up: one whose sides differ, one on an account nobody listed, or more than one currency. */
export const cannotBeAdded = (entries: readonly Entry[], f: Facts): readonly string[] => {
  const accounts = new Set(kept(f, LedgerAccount).map((a) => a.id));
  const currencies = currenciesIn(linesOfAll(entries));
  return [
    ...entries.filter((e) => sum(e.value.lines.map(debitOf)) !== 0).map((e) => `the two sides of journal-entry ${e.id} to agree`),
    ...entries.flatMap((e) => [...new Set(e.value.lines.map((l) => l.account).filter((a) => !accounts.has(a)))].map((a) => `a ledger-account for ${a}, which journal-entry ${e.id} names`)),
    ...(currencies.length > 1 ? [`every journal-entry in one currency, because ${currencies.join(" and ")} are never added`] : []),
  ];
};
/** The last month that has ended, as the books name a month. */
export const lastMonth = (today: string): string => new Date(Date.UTC(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7);
/** How far one amount is from another. There is no percent of nothing. */
export const gapBetween = (now: number, then: number): { readonly money: number; readonly percent: number | null } =>
  ({ money: rounded(now - then), percent: then === 0 ? null : Math.round(((now - then) / Math.abs(then)) * 1000) / 10 || 0 });
