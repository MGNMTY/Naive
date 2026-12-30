// What customers owe, worked out from the bills sent, the receipts that name them, the credit notes against them and what
// was written off. Nothing here is stored: it is worked out on every read (EE-543), so it is never out of step
// with the bills. Every activity of 9.2 that says what is owed or late asks this file, so no two of them disagree. Pure.

import { placeOf } from "../../../engine/program/acts.ts";
import type { Facts } from "../../../engine/program/program.ts";
import { daysBetween } from "../../../platform/clock.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { sumIn } from "./money.ts";
import { inWords, sum, type Money } from "../figures-and-words.ts";
import { kept, type Kept } from "../records-of-a-run.ts";

export type Bill = Kept<Invoice>;
export type Receipt = Kept<Payment>;

/** Every bill that stands: sent to a customer, and not a draft, cancelled, or a credit note, which only takes off another. */
export const billsOf = (f: Facts): readonly Bill[] => kept(f, Invoice).filter(({ value: b }) =>
  b.direction === "issued" && (b.status === "issued" || b.status === "settled" || b.status === "disputed") && (b.kind === undefined || b.kind === "invoice" || b.kind === "debit-note"));
/** Whether a bill can be called late: one in dispute or settled cannot. */
export const isDue = (b: Bill): boolean => b.value.status === "issued";

const HAS_MOVED = new Set<Payment["status"]>(["fulfilled", "approved", undefined]);
const moved = (p: Payment): boolean => p.value_date !== undefined && p.returned === undefined && HAS_MOVED.has(p.status);
/** Money that came in from customers and stayed. */
export const receiptsOf = (f: Facts): readonly Receipt[] => kept(f, Payment).filter(({ value: p }) => p.direction === "incoming" && (p.kind ?? "payment") === "payment" && moved(p));
/** Receipts that name no bill, so nobody knows yet whose they are. */
export const looseReceipts = (f: Facts): readonly Receipt[] => receiptsOf(f).filter((p) => p.value.invoice === undefined);
/** The receipts naming no bill that may have paid this one: in its currency, on or after the day it was sent. */
export const maybePaidBy = (f: Facts, b: Bill): readonly Receipt[] => looseReceipts(f).filter(({ value: p }) => p.amount.currency === b.value.payable_amount.currency && (p.value_date ?? "") >= b.value.issue_date);

/** One write-off: what it took off a customer's debt, on which day, and the bill it names when it names one. */
export interface WriteOff { readonly id: string; readonly on: string; readonly period: string; readonly bill: string | undefined; readonly amounts: readonly Money[]; /** Whether it is a debt given up as lost, and not a correction of the books. */ readonly isLoss: boolean }
/** Adjusting entries that credit a customer's account. An entry that was reversed took nothing off, and neither did its reversal. */
export const writeOffsOf = (f: Facts): readonly WriteOff[] => {
  const posted = kept(f, JournalEntry).filter(({ value: j }) => j.status !== "void" && j.status !== "draft"), undone = new Set(posted.map((j) => j.value.reverses));
  return posted.filter((j) => j.value.source === "adjustment" && j.value.reverses === undefined && !undone.has(j.id)).flatMap(({ id, value: j }) => {
    const amounts = j.lines.flatMap((l) => l.customer !== undefined && l.credit ? [l.credit] : []);
    return amounts.length ? [{ id, on: j.entry_date, period: j.period ?? j.entry_date.slice(0, 7), bill: j.source_record?.split("/").at(-1), amounts, isLoss: j.adjustment_kind === undefined }] : [];
  });
};

/** One thing that took something off a bill, and the day it did. */
interface TakenOff { readonly on: string; readonly value: number; readonly kind: "money" | "let go" }
/** What was taken off a bill: money that came in, less money given back, credit notes against it, and write-offs. */
const takenOff = (f: Facts, b: Bill, writeOffs: readonly WriteOff[]): readonly TakenOff[] => {
  const currency = b.value.payable_amount.currency, inIt = (m: Money): number => sumIn(currency, [m]);
  return [
    ...receiptsOf(f).filter((p) => p.value.invoice === b.id).map(({ value: p }) => ({ on: p.value_date ?? "", value: inIt(p.amount), kind: "money" as const })),
    ...kept(f, Payment).filter(({ value: p }) => p.direction === "outgoing" && p.kind === "refund" && p.invoice === b.id && moved(p)).map(({ value: p }) => ({ on: p.value_date ?? "", value: -inIt(p.amount), kind: "money" as const })),
    ...kept(f, Invoice).filter(({ value: n }) => n.direction === "issued" && n.kind === "credit-note" && n.original_invoice === b.id && n.status !== "void" && n.status !== "draft" && n.status !== undefined)
      .map(({ value: n }) => ({ on: n.issue_date, value: Math.abs(inIt(n.payable_amount)), kind: "let go" as const })),
    ...writeOffs.filter((w) => w.bill === b.id).map((w) => ({ on: w.on, value: sumIn(currency, w.amounts), kind: "let go" as const })),
  ];
};

/** The last day anybody could mean, for a balance as it stands today. */
const ALWAYS = "9999-12-31";
/**
 * What is still owed on a bill at the end of a day. A bill marked settled owes nothing once it is, however it was
 * settled, so what no record explains is taken off it from the start.
 */
export const leftOn = (f: Facts, b: Bill, day = ALWAYS, writeOffs: readonly WriteOff[] = writeOffsOf(f)): number => {
  const off = takenOff(f, b, writeOffs), all = b.value.payable_amount.value;
  const unexplained = b.value.status === "settled" ? sum([all, ...off.map((x) => -x.value)]) : 0;
  return sum([all, -unexplained, ...off.flatMap((x) => x.on <= day ? [-x.value] : [])]);
};

/** The parts of a payment plan that are in the bill's own currency. What another currency would come to is not worked out here. */
const planOf = (b: Bill["value"]) => (b.installments ?? []).filter((i) => i.amount.currency === b.payable_amount.currency);
/** The parts a bill falls due in: its payment plan, or the whole of it on its one due day, or no day at all. */
const partsOf = ({ value: b }: Bill): readonly { readonly due: string | undefined; readonly value: number }[] =>
  planOf(b).length ? planOf(b).map((i) => ({ due: i.due_date, value: i.amount.value })).toSorted((x, y) => x.due.localeCompare(y.due)) : [{ due: b.due_date, value: b.payable_amount.value }];
/**
 * The parts of a bill still owed at the end of a day. What was paid covers the part due first. A payment plan may hold
 * less than is owed, as when a bill grew after both sides agreed: what is beyond the plan is due as the bill first said.
 */
export const openParts = (f: Facts, b: Bill, day = ALWAYS, writeOffs: readonly WriteOff[] = writeOffsOf(f)): readonly { readonly due: string | undefined; readonly left: number }[] => {
  const left = leftOn(f, b, day, writeOffs), planned = partsOf(b), beyond = sum([left, ...planned.map((p) => -p.value)]);
  const parts = beyond > 0 ? [{ due: b.value.due_date, value: beyond }, ...planned] : planned;
  let covered = sum([...parts.map((p) => p.value), -left]);
  return parts.flatMap((p) => { const left = sum([p.value, -Math.max(0, Math.min(p.value, covered))]); covered = sum([covered, -p.value]); return left > 0 ? [{ due: p.due, left }] : []; });
};
/** The day a bill is due: the first part still open, or the last one when all is paid. Undefined when it names none. */
export const dueOf = (f: Facts, b: Bill): string | undefined => openParts(f, b)[0]?.due ?? partsOf(b).at(-1)?.due;
/** How much of a bill is late today, and how many days late its oldest open part is. */
export const lateToday = (f: Facts, b: Bill): { readonly amount: number; readonly days: number } => {
  const late = isDue(b) ? openParts(f, b).flatMap((p) => p.due !== undefined && p.due < f.today ? [{ left: p.left, days: daysBetween(p.due, f.today) }] : []) : [];
  return { amount: sum(late.map((p) => p.left)), days: late[0]?.days ?? 0 };
};

/** The day a bill was paid in full by receipts, or undefined while it is not, or once the rest of it was given up as lost. */
const paidOn = (f: Facts, b: Bill): string | undefined => {
  if (leftOn(f, b) > 0 || writeOffsOf(f).some((w) => w.bill === b.id && w.isLoss)) return undefined;
  return receiptsOf(f).filter((p) => p.value.invoice === b.id).flatMap((p) => p.value.value_date ?? []).toSorted().at(-1);
};
/** How many days after the due day a bill was paid: below zero when it was early. Undefined while that cannot be said. */
export const paidLateBy = (f: Facts, b: Bill): number | undefined => { const paid = paidOn(f, b), due = b.value.installments?.at(-1)?.due_date ?? b.value.due_date; return paid === undefined || due === undefined ? undefined : daysBetween(due, paid); };

/** How a debt's age is named in a report. */
export const ageOf = (days: number): string => days <= 30 ? "1 to 30 days" : days <= 60 ? "31 to 60 days" : days <= 90 ? "61 to 90 days" : "over 90 days";
export const NO_DUE_DATE = "no due date";
/** What is overdue on a day by how late it is, with the bills that name no due day on their own. */
export const agesOn = (f: Facts, bills: readonly Bill[], day: string, writeOffs: readonly WriteOff[]): Readonly<Record<string, number>> => {
  const rows = bills.flatMap((b) => openParts(f, b, day, writeOffs).flatMap((p) => p.due === undefined ? [[NO_DUE_DATE, p.left] as const] : p.due < day ? [[ageOf(daysBetween(p.due, day)), p.left] as const] : []));
  return Object.fromEntries([...new Set(rows.map(([age]) => age))].map((age) => [age, sum(rows.filter(([a]) => a === age).map(([, left]) => left))]));
};
/** The most a customer owed at the end of any one day. */
export const mostOwed = (f: Facts, bills: readonly Bill[]): number => {
  const days = [...new Set(bills.flatMap((b) => [b.value.issue_date, ...takenOff(f, b, writeOffsOf(f)).map((x) => x.on)]))];
  return Math.max(0, ...days.map((d) => sum(bills.filter((b) => b.value.issue_date <= d).map((b) => leftOn(f, b, d)))));
};
/** The customer a bill was sent to. */
export const customerOf = (b: Bill): string => b.value.customer ?? "no customer named";
/** The number a customer knows a bill by. */
export const numberOf = (b: Bill): string => b.value.invoice_number ?? b.id;
/** What is left on a bill, in words. */
export const leftInWords = (f: Facts, b: Bill): string => inWords(leftOn(f, b), b.value.payable_amount.currency);
/**
 * What fell due on a bill by today, and how much of that receipts had paid by its day. What a credit note or a correction
 * took off was never to be paid, so it is taken off the part due first. A debt given up as lost was, so it still counts.
 */
export const onTime = (f: Facts, b: Bill): { readonly due: number; readonly paid: number } => {
  const got = receiptsOf(f).filter((p) => p.value.invoice === b.id), by = (day: string): number => sumIn(b.value.payable_amount.currency, got.filter((p) => (p.value.value_date ?? "") <= day).map((p) => p.value.amount));
  const waived = sum(takenOff(f, b, writeOffsOf(f).filter((w) => !w.isLoss)).filter((x) => x.kind === "let go").map((x) => x.value));
  let before = 0, due = 0, paid = 0, off = waived;
  for (const part of partsOf(b)) {
    const less = Math.min(part.value, off), p = { due: part.due, value: sum([part.value, -less]) }, upTo = sum([before, p.value]);
    off = sum([off, -less]);
    if (p.due !== undefined && (p.due < f.today || leftOn(f, b) <= 0)) { due = sum([due, p.value]); paid = sum([paid, Math.max(0, Math.min(by(p.due), upTo) - before)]); }
    before = upTo;
  }
  return { due, paid };
};
/** The file a bill is kept in, which is how a question names the bill it decides about. */
export const fileOf = (b: Bill): string => `${placeOf(Invoice)}/${b.id}.json`;
/** What an unmatched receipt that may have paid a bill keeps from being said about it. */
export const mayBePaid = (f: Facts, b: Bill): string | null => {
  const loose = maybePaidBy(f, b).map((p) => p.id);
  return loose.length ? `the payment ${loose.join(", ")} names no bill, and it may have paid ${numberOf(b)}` : null;
};
