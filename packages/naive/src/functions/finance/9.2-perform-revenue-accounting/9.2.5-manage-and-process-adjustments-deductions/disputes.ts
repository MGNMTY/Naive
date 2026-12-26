// Which customer says which bill is wrong, and what each way of settling it comes to. A support case names its customer and
// not its bill, so the bill is worked out here, once, for every activity of 9.2.5. Pure.
import type { Facts } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import type { Work } from "../business.ts";
import { currencyOf } from "../money.ts";
import { says, sum } from "../../figures-and-words.ts";
import { kept, type Kept } from "../../records-of-a-run.ts";
import { billsOf, fileOf, numberOf, type Bill } from "../receivables.ts";

/** One bill a customer says is wrong, and the case they said it in. */
export interface Dispute { readonly bill: Bill; readonly said: Kept<SupportCase> }

/** How the ids of the questions of 9.2.5 begin. */
export const QUESTIONS = "adjust-";
/** Cancelled bills. A customer may still wait for an answer about one. */
const cancelled = (f: Facts): readonly Bill[] => kept(f, Invoice).filter(({ value: b }) => b.direction === "issued" && b.status === "void" && (b.kind ?? "invoice") === "invoice");
export const isCancelled = (b: Bill): boolean => b.value.status === "void";
const wordsOf = ({ value: c }: Kept<SupportCase>): string => `${c.summary} ${c.reason ?? ""}`;
const isAboutMoney = (c: Kept<SupportCase>): boolean => /\b(bill|invoic|charg|pay|paid|pric|refund|deduct)/i.test(wordsOf(c));
/** Whether the customer let the case go: it was closed, and nobody wrote down that it was put right. */
export const isLetGo = (c: Kept<SupportCase>): boolean => c.value.status === "closed" && !c.value.resolution;
const isLive = (c: Kept<SupportCase>): boolean => (c.value.status !== "resolved" && c.value.status !== "closed") || isLetGo(c);

/** The bill a case is about: the one it names, or the only one the customer had by then. A cancelled one counts when no other does. */
const billFor = (c: Kept<SupportCase>, standing: readonly Bill[], gone: readonly Bill[]): Bill | "several" | undefined => {
  const own = (bills: readonly Bill[]): readonly Bill[] => bills.filter((b) => b.value.customer === c.value.customer && b.value.issue_date <= c.value.opened.slice(0, 10));
  const named = own([...standing, ...gone]).filter((b) => says(wordsOf(c), numberOf(b)));
  const meant = named.length ? named : own(standing).length ? own(standing) : own(gone);
  return meant.length > 1 ? "several" : meant[0];
};
/** The newest case nobody closed comes first, then the newest that was closed. */
const firstToAnswer = (a: Dispute, b: Dispute): number => Number(isLetGo(a.said)) - Number(isLetGo(b.said)) || b.said.value.opened.localeCompare(a.said.value.opened);
/** Every bill a customer says is wrong, once each, and the cases nobody can place. */
export const disputes = (f: Facts): Work<Dispute> => {
  const standing = billsOf(f), gone = cancelled(f), found: Dispute[] = [], blocked: string[] = [];
  for (const c of kept(f, SupportCase).filter((x) => x.value.customer !== undefined && isLive(x))) {
    const bill = billFor(c, standing, gone), isNamed = typeof bill === "object" && says(wordsOf(c), numberOf(bill));
    if (!isAboutMoney(c) && !isNamed) continue;
    if (bill === "several") blocked.push(`the case ${c.id} does not say which bill of ${c.value.customer} it is about`);
    else if (!bill) blocked.push(`the case ${c.id} is about a bill, and no bill was sent to ${c.value.customer} before it`);
    else found.push({ bill, said: c });
  }
  const ready = [...new Set(found.map((d) => d.bill.id))].flatMap((id) => found.filter((d) => d.bill.id === id).toSorted(firstToAnswer).slice(0, 1));
  const others = found.filter((d) => !ready.includes(d) && !isLetGo(d.said));
  return { ready, blocked: [...blocked, ...others.map((d) => `the case ${d.said.id} is about the invoice ${numberOf(d.bill)} too, and an older one than the case worked on`)] };
};

/** The questions about a bill that a person has not withdrawn. */
const askedOn = (f: Facts, b: Bill): readonly Kept<DecisionRecord>[] => kept(f, DecisionRecord).filter((d) => d.value.decides?.path === fileOf(b) && d.id.startsWith(QUESTIONS));
/** What a person answered about a bill since the customer spoke up, the newest first. An older answer was to something else. */
export const settledOn = (f: Facts, { bill, said }: Dispute): Kept<DecisionRecord> | undefined =>
  askedOn(f, bill).filter((d) => d.value.status === "decided" && (d.value.decided_at ?? "") >= said.value.opened).toSorted((a, b) => (b.value.decided_at ?? "").localeCompare(a.value.decided_at ?? ""))[0];
/** What a dispute is known by: its bill, and its case too when a person had already answered about that bill before. */
export const nameOf = (f: Facts, { bill, said }: Dispute): string => {
  const before = askedOn(f, bill).some((d) => d.id === `${QUESTIONS}${bill.id}` && d.value.status === "decided" && (d.value.decided_at ?? "") < said.value.opened);
  return before ? `${bill.id}-${said.id}` : bill.id;
};

/** One way to settle a bill: leave it, or take one line off it. `change` is what that does to the amount due. */
export interface Way { readonly id: string; readonly change: number; readonly line?: string }
const AS_IT_IS = "as-it-is";
const cents = (n: number): number => Math.round(n * 100) / 100;
/** Every way to settle a bill, with the tax of a line going with the line. */
export const waysFor = ({ value: b }: Bill): readonly Way[] => [
  { id: AS_IT_IS, change: 0 },
  ...b.lines.flatMap((l, i) => l.line_amount.value > 0 ? [{ id: `without-line-${i + 1}`, change: -cents(l.line_amount.value * (1 + (l.tax_percent ?? 0) / 100)), line: l.description }] : []),
];
/** Why no change to a bill can be measured, or null when one can. */
const unmeasurable = (b: Bill): string | null => {
  const { lines, tax_total: tax, payable_amount: due } = b.value, amounts = [...lines.map((l) => l.line_amount), ...(tax ? [tax] : [])];
  if (amounts.some((m) => m.currency !== currencyOf(b)) || cents(sum(amounts.map((m) => m.value))) !== cents(due.value)) return `the lines and tax of the invoice ${numberOf(b)} do not add up to the amount due`;
  return tax && tax.value !== 0 && lines.every((l) => l.tax_percent === undefined) ? `the invoice ${numberOf(b)} charges tax, and no line says how much of it is its own` : null;
};
/** The disputes a person can judge: the bill adds up and somebody found the cause. A cancelled bill needs no change. */
export const judgeable = (f: Facts): Work<Dispute> => {
  const { ready: all, blocked } = disputes(f), ready: Dispute[] = [], lacks = [...blocked];
  for (const d of all) {
    const wrong = isCancelled(d.bill) ? `the invoice ${numberOf(d.bill)} was cancelled, so nothing about it needs changing` : unmeasurable(d.bill) ?? (d.said.value.root_cause ? null : `nobody found out why the case ${d.said.id} came about`);
    if (wrong) lacks.push(wrong); else ready.push(d);
  }
  return { ready, blocked: lacks };
};
