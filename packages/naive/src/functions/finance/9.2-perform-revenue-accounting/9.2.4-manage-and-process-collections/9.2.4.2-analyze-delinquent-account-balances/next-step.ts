// What to do next about each overdue bill (9.2.4.2): which bills are chased, the steps to choose from and the figures. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { addDays, daysBetween } from "../../../../../platform/clock.ts";
import type { Work } from "../../business.ts";
import { inOneOrEach } from "../../money.ts";
import { sum, type Figures } from "../../../figures-and-words.ts";
import { DRAWN_UP, isOpen, type Question } from "../../../open-questions.ts";
import { kept } from "../../../records-of-a-run.ts";
import { billsOf, customerOf, dueOf, fileOf, isDue, lateToday, leftInWords, leftOn, mayBePaid, numberOf, openParts, receiptsOf, type Bill } from "../../receivables.ts";
import { lastWord, latePolicy } from "../late-policy.ts";

/** The overdue bills that can be chased, and the ones that may be wrong or paid. A bill in dispute is not chased. */
export const overdue = (f: Facts): Work<Bill> => {
  const ready: Bill[] = [], blocked: string[] = [];
  for (const b of billsOf(f).filter((x) => isDue(x) && leftOn(f, x) > 0)) {
    const dateless = openParts(f, b).some((p) => p.due === undefined), paid = lateToday(f, b).amount > 0 ? mayBePaid(f, b) : null;
    if (dateless) blocked.push(`the invoice ${numberOf(b)} does not say when it is due`);
    else if (paid) blocked.push(paid);
    else if (lateToday(f, b).amount > 0) ready.push(b);
  }
  return { ready, blocked };
};

/** The usual steps, where no approved policy names any. */
const USUAL = ["Send a reminder", "Call the customer", "Offer a plan to pay", "Pass it on to somebody who collects debts"] as const;
const idOf = (b: Bill): string => `overdue-${b.id}`;
export const questions = (f: Facts): readonly Question[] => overdue(f).ready.map((b) => {
  const rules = latePolicy(f)?.value.rules.map((r) => r.text) ?? [], steps = rules.length ? rules : USUAL, word = lastWord(f, b), due = dueOf(f, b) ?? "", named = receiptsOf(f).filter((p) => p.value.invoice === b.id);
  return {
    id: idOf(b),
    // While nobody knows what the customer said, only the first step is offered.
    opensWith: DRAWN_UP, settled: { question: `What do we do next about bill ${numberOf(b)} to ${customerOf(b)}, which was due on ${due}?`, decides: { path: fileOf(b) }, options: word ? [...steps] : steps.slice(0, 1) },
    held: { must: [leftInWords(f, b), due, ...(word?.value.outcome ? [word.value.outcome] : [])], grows: true },
    inputs: { bill: b.value, still_owed: leftInWords(f, b), days_late: lateToday(f, b).days, receipts: named.map((p) => p.value), customer_said: word?.value ?? "nobody has looked at what the customer said" },
  };
});

/** How many days after its day each receipt came in, against the part of the bill that was open then. */
const daysOfEach = (f: Facts, customer: string): readonly number[] => billsOf(f).filter((b) => customerOf(b) === customer).flatMap((b) => receiptsOf(f).filter((p) => p.value.invoice === b.id)
  .flatMap(({ value: { value_date: on } }) => { const due = on === undefined ? undefined : openParts(f, b, addDays(on, -1))[0]?.due; return on === undefined || due === undefined ? [] : [daysBetween(due, on)]; }));
export const figures = (f: Facts): Figures => {
  const late = overdue(f).ready, usual = (own: readonly Bill[]): number | null => { const days = own[0] ? daysOfEach(f, customerOf(own[0])) : []; return days.length ? Math.round(sum(days) / days.length * 10) / 10 : null; };
  if (!late.length) return {};
  return {
    "What is still owed on each overdue bill": Object.fromEntries(late.map((b) => [b.id, leftOn(f, b)])),
    "How long each bill has been overdue": Object.fromEntries(late.map((b) => [b.id, lateToday(f, b).days])),
    "How late the customer usually pays": inOneOrEach(late, customerOf, usual),
  };
};
/** Open questions about a bill that is no longer chased. Only a person withdraws a question. */
export const pointless = (f: Facts): readonly string[] => {
  const chased = new Set(overdue(f).ready.map(idOf)), bills = new Set(billsOf(f).filter((b) => isDue(b) && leftOn(f, b) > 0).map(idOf));
  return kept(f, DecisionRecord).filter((d) => isOpen(d) && d.id.startsWith("overdue-") && !chased.has(d.id) && !bills.has(d.id)).map((d) => `the question ${d.id} is about a bill nobody chases any more, so a person can withdraw it`);
};
