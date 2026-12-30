// Whether a customer's credit should stay, rise, fall or stop (9.2.1.5): who is reviewed, what is asked, and the figures
// the answer rests on. A customer is reviewed once a month at most, and never while an earlier question waits. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { numbersIn, type Work } from "../../business.ts";
import { by, currencyOf, inEach } from "../../money.ts";
import { sum, type Figures } from "../../../figures-and-words.ts";
import { DRAWN_UP, isOpen, type Question } from "../../../open-questions.ts";
import { kept, type Kept } from "../../../records-of-a-run.ts";
import { billsOf, customerOf, dueOf, lateToday, leftInWords, leftOn, maybePaidBy, mostOwed, receiptsOf, type Bill } from "../../receivables.ts";
import { amountIn, creditDecisions, creditPolicy } from "../credit-policy.ts";

/** A customer with bills that stand. */
interface Account { readonly customer: string; readonly bills: readonly Bill[] }
const isLate = (f: Facts, b: Bill): boolean => lateToday(f, b).amount > 0;
/** The customers that can be judged, and the ones who may have paid already. */
export const accounts = (f: Facts): Work<Account> => {
  const bills = billsOf(f).filter((b) => b.value.customer !== undefined), all = [...new Set(bills.map(customerOf))].map((customer) => ({ customer, bills: bills.filter((b) => customerOf(b) === customer) }));
  const unclear = all.map((a) => ({ ...a, loose: [...new Set(a.bills.filter((b) => isLate(f, b)).flatMap((b) => maybePaidBy(f, b).map((p) => p.id)))] }));
  return {
    ready: unclear.filter((a) => !a.loose.length),
    blocked: unclear.filter((a) => a.loose.length).map((a) => `${a.customer} looks late, and the payment ${a.loose.join(", ")} names no bill, so it may be theirs`),
  };
};

/**
 * What the customer may owe today, in words, from the newest decision that says so. Keeping the credit says nothing new,
 * restoring it brings back what held before it was stopped, and raising or lowering it says no amount by itself.
 */
const creditToday = (f: Facts, customer: string): string => {
  const answers = creditDecisions(f, customer).map((d) => ({ says: d.value.answer ?? "", on: d.value.decided_at?.slice(0, 10) })).filter((a) => !/^keep\b/i.test(a.says));
  const newest = /^restore\b/i.test(answers[0]?.says ?? "") ? answers.find((a) => !/^(restore|stop)\b/i.test(a.says)) : answers[0], limit = amountIn(newest?.says), moved = /^(raise|lower)\b/i.exec(newest?.says ?? "")?.[1];
  if (limit) return `Today it is ${limit}.`;
  if (moved) return `It was ${moved.toLowerCase()}${/e$/i.test(moved) ? "d" : "ed"}${newest?.on ? ` on ${newest.on}` : ""}, and nobody wrote down to how much.`;
  return /^stop\b/i.test(newest?.says ?? "") ? "Today it is stopped." : "No limit is on record.";
};
/** What the customer said last, where somebody wrote it down. */
const lastSaid = (f: Facts, customer: string): Kept<Interaction> | undefined =>
  kept(f, Interaction).filter(({ value: i }) => i.customer === customer && i.outcome !== undefined).toSorted((a, b) => b.value.happened_at.localeCompare(a.value.happened_at))[0];
/** The policy's rules about paying late or about credit. */
const rulesOf = (f: Facts): readonly string[] => (creditPolicy(f)?.value.rules ?? []).filter((r) => /\b(late|credit|owe[ds]?|overdue|limit)\b/i.test(r.text)).map((r) => r.text);

/** The review of a customer: the one still open, or this month's. */
const reviewOf = (f: Facts, customer: string): string => {
  const start = `credit-review-${customer}-`, open = kept(f, DecisionRecord).find((d) => isOpen(d) && d.id.startsWith(start) && /^\d{4}-\d{2}$/.test(d.id.slice(start.length)));
  return open?.id ?? `${start}${f.today.slice(0, 7)}`;
};
export const questions = (f: Facts): readonly Question[] => accounts(f).ready.map(({ customer, bills }) => {
  const late = bills.filter((b) => isLate(f, b)), next = bills.filter((b) => leftOn(f, b) > 0).flatMap((b) => dueOf(f, b) ?? []).toSorted()[0];
  const said = lastSaid(f, customer), earlier = creditDecisions(f, customer)[0], rules = rulesOf(f), named = new Set(bills.map((b) => b.id));
  return {
    id: reviewOf(f, customer),
    opensWith: DRAWN_UP, settled: { question: `What credit should ${customer} have from now on? ${creditToday(f, customer)}`, options: ["Keep the credit", "Raise the credit", "Lower the credit", "Stop the credit"] },
    held: { must: [
      ...late.map((b) => leftInWords(f, b)), ...(late.length || next === undefined ? [] : [next]), ...(said?.value.outcome ? [said.value.outcome] : []),
      ...rules.flatMap(numbersIn), ...(earlier?.value.reasons ?? []).flatMap((r) => numbersIn(r.claim)),
    ], grows: true },
    inputs: {
      bills: bills.map((b) => ({ ...b.value, still_owed: leftInWords(f, b), days_late: lateToday(f, b).days })), payments: receiptsOf(f).filter((p) => named.has(p.value.invoice ?? "")).map((p) => p.value),
      earlier_decision: earlier?.value ?? "none", last_said: said?.value ?? "nobody wrote down what this customer said", policy_rules: rules,
    },
  };
});

export const figures = (f: Facts): Figures => {
  const bills = accounts(f).ready.flatMap((a) => a.bills), each = <T>(figure: (_bills: readonly Bill[]) => T) => inEach(bills.map(currencyOf), (c) => by(bills.filter((b) => currencyOf(b) === c), customerOf, figure));
  return {
    "What the customer owes today and how much of it is late": each((own) => ({ owes: sum(own.map((b) => leftOn(f, b))), late: sum(own.map((b) => lateToday(f, b).amount)) })),
    "How much they bought on credit each year": each((own) => by(own, (b) => b.value.issue_date.slice(0, 4), (year) => sum(year.map((b) => b.value.payable_amount.value)))),
    "The most they have owed at one time": each((own) => mostOwed(f, own)),
  };
};
