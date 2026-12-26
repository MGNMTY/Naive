// The credit and collections report for the last full month (9.2.1.6): worked out from the records and stored nowhere. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { addDays } from "../../../../../platform/clock.ts";
import { by, currencyOf, inEach, sumIn } from "../../money.ts";
import { sum, type Figures } from "../../../figures-and-words.ts";
import { hasAny, kept, one } from "../../../records-of-a-run.ts";
import { agesOn, billsOf, customerOf, leftOn, NO_DUE_DATE, receiptsOf, writeOffsOf, type Bill } from "../../receivables.ts";

const CLOSED = new Set<LegalMatter["status"]>(["resolved", "closed", "withdrawn"]);
/** Whether a customer is the other side of a legal matter that is still open, by their own id or the party behind it. */
const inDispute = (f: Facts, customer: string): boolean => {
  const party = one(f, Customer, customer)?.value.party;
  return kept(f, LegalMatter).some(({ value: m }) => !CLOSED.has(m.status) && m.counterparty !== undefined && (m.counterparty === customer || m.counterparty === party));
};

export const figures = (f: Facts): Figures => {
  const end = addDays(`${f.today.slice(0, 7)}-01`, -1), month = end.slice(0, 7), before = addDays(`${month}-01`, -1);
  const bills = billsOf(f).filter((b) => b.value.issue_date <= end), standing = new Set(bills.map((b) => b.id)), lost = writeOffsOf(f);
  const receipts = receiptsOf(f).map((p) => p.value).filter((p) => p.value_date?.startsWith(month));
  const matched = receipts.filter((p) => standing.has(p.invoice ?? "")).map((p) => p.amount), loose = receipts.filter((p) => !standing.has(p.invoice ?? "")).map((p) => p.amount);
  const each = <T>(figure: (_currency: string, _bills: readonly Bill[]) => T) => inEach([...bills.map(currencyOf), ...receipts.map((p) => p.amount.currency)], (c) => figure(c, bills.filter((b) => currencyOf(b) === c)));
  const overdue = (own: readonly Bill[]): number => sum(Object.entries(agesOn(f, own, end, lost)).flatMap(([age, left]) => age === NO_DUE_DATE ? [] : [left]));
  const decided = kept(f, DecisionRecord).filter(({ value: d }) => d.status === "decided" && /\bcredit\b/i.test(d.question) && d.decided_at?.startsWith(month));
  return {
    "What was owed at the start, billed, collected and still owed at the end": each((c, own) => ({
      start: sum(own.filter((b) => b.value.issue_date <= before).map((b) => leftOn(f, b, before, lost))),
      billed: sum(own.filter((b) => b.value.issue_date > before).map((b) => b.value.payable_amount.value)),
      collected: sumIn(c, matched), end: sum(own.map((b) => leftOn(f, b, end, lost))),
    })),
    "What was received that is matched to no standing bill": each((c) => sumIn(c, loose)),
    "What is overdue, by how late it is": each((_c, own) => agesOn(f, own, end, lost)),
    "What was written off as lost": hasAny(f, JournalEntry) ? each((c) => sumIn(c, lost.filter((w) => w.isLoss && w.period === month).flatMap((w) => w.amounts))) : null,
    "Which credit decisions were taken, and the answer each got": hasAny(f, DecisionRecord) ? Object.fromEntries(decided.map((d) => [d.id, d.value.answer ?? ""])) : null,
    "How much of what is overdue is owed by a customer in an open legal matter": hasAny(f, LegalMatter)
      ? each((_c, own) => by(own.filter((b) => overdue([b]) > 0 && inDispute(f, customerOf(b))), customerOf, overdue)) : null,
  };
};
