// Who owes what and how late it is (9.2.3.4): worked out afresh on every read and stored nowhere. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { daysBetween } from "../../../../../platform/clock.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { by, currencyOf, inEach, sumIn } from "../../money.ts";
import { sum, type Figures } from "../../../figures-and-words.ts";
import { hasAny } from "../../../records-of-a-run.ts";
import { ageOf, billsOf, customerOf, leftOn, NO_DUE_DATE, openParts, receiptsOf, writeOffsOf, type Bill } from "../../receivables.ts";

export const figures = (f: Facts): Figures => {
  const lost = writeOffsOf(f), left = (b: Bill): number => leftOn(f, b, undefined, lost), bills = billsOf(f), standing = new Set(bills.map((b) => b.id)), open = bills.filter((b) => left(b) !== 0);
  const loose = receiptsOf(f).filter((p) => !standing.has(p.value.invoice ?? "")).map((p) => p.value.amount), unnamed = lost.filter((w) => w.bill === undefined).flatMap((w) => w.amounts);
  const each = <T>(figure: (_currency: string, _open: readonly Bill[]) => T) => inEach([...bills.map(currencyOf), ...loose.map((m) => m.currency), ...unnamed.map((m) => m.currency)], (c) => figure(c, open.filter((b) => currencyOf(b) === c)));
  const age = (due: string | undefined): string => due === undefined ? NO_DUE_DATE : due >= f.today ? "not yet due" : `${ageOf(daysBetween(due, f.today))} late`;
  const owes = (own: readonly Bill[]) => by(own, customerOf, (of) => sum(of.map(left)));
  /** The share of the biggest debtor. A customer whose account stands in their favour owes nothing. */
  const mostOf = (own: readonly Bill[]): number | null => { const debts = Object.values(owes(own)).filter((v) => v > 0), all = sum(debts); return all > 0 ? Math.max(...debts) / all : null; };
  return {
    "What each customer owes": each((_c, own) => owes(own)),
    "How much is not yet due, and how late the rest is": each((_c, own) => by(own.flatMap((b) => openParts(f, b, undefined, lost)), (p) => age(p.due), (of) => sum(of.map((p) => p.left)))),
    "Money received that is not matched to a bill": each((c) => sumIn(c, loose)),
    "What was written off without naming a bill": hasAny(f, JournalEntry) ? each((c) => sumIn(c, unnamed)) : null,
    "The share of the total owed by the customer who owes the most": each((_c, own) => mostOf(own)),
  };
};
