// What a late customer who asks for more time gets (9.2.4.3). What the policy allows is agreed and goes on the bill as a
// payment plan a person states. What goes beyond it is a question for a person. The signed terms are asked of external
// relationships. Once somebody writes them up, the plan and the request stand. Pure.
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import type { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E9_2_4_3 } from "../../../handles.ts";
import type { Work } from "../../business.ts";
import { currencyOf } from "../../money.ts";
import { requestOf, withWord, type Named, type Want } from "../../../asks-for-records.ts";
import { inWords, sum, type Figures } from "../../../figures-and-words.ts";
import { DRAWN_UP, type Question } from "../../../open-questions.ts";
import { asKept, one, type Kept } from "../../../records-of-a-run.ts";
import { billsOf, dueOf, fileOf, lateToday, leftInWords, leftOn, mayBePaid, numberOf, receiptsOf, type Bill } from "../../receivables.ts";
import { heardOn, lastWord, latePolicy, mostTime } from "../late-policy.ts";

export const FROM: string = E9_2_4_3;
/** One late bill whose customer asks for something. */
interface Talk { readonly bill: Bill; readonly customer: Kept<Customer>; readonly name: string; readonly word: Kept<Interaction>; readonly asks: string; readonly since: string }

/** The day a debt began: the day the bill first named, whatever plan was agreed after it, or the first part missed. */
const fellDue = (f: Facts, b: Bill): string | undefined => b.value.due_date !== undefined && b.value.due_date < f.today ? b.value.due_date : lateToday(f, b).amount > 0 ? dueOf(f, b) : undefined;
/** The late bills whose customer asks for terms, and what the others lack. A customer who asked for nothing is only chased. */
export const talks = (f: Facts): Work<Talk> => {
  const ready: Talk[] = [], blocked: string[] = [];
  for (const b of billsOf(f).filter((x) => leftOn(f, x) > 0)) {
    const since = fellDue(f, b), customer = one(f, Customer, b.value.customer), word = lastWord(f, b), paid = mayBePaid(f, b);
    if (since === undefined || !heardOn(f, b).length) continue;
    if (b.value.status === "disputed") blocked.push(`the invoice ${numberOf(b)} is in dispute, which is settled before any terms`);
    else if (paid) blocked.push(paid);
    else if (!customer?.value.party || !customer.value.name) blocked.push(`nobody recorded the legal party behind the customer of ${numberOf(b)}`);
    else if (!word?.value.outcome) blocked.push(`no interaction says what the customer of ${numberOf(b)} asks for`);
    else ready.push({ bill: b, customer, name: customer.value.name, word, asks: word.value.outcome, since });
  }
  return { ready, blocked };
};

const paidSoFar = (f: Facts, b: Bill): number => sum(receiptsOf(f).filter((p) => p.value.invoice === b.id && p.value.amount.currency === currencyOf(b)).map((p) => p.value.amount.value));
export const questions = (f: Facts): readonly Question[] => talks(f).ready.map(({ bill: b, name, asks, since }) => {
  const most = mostTime(f), paid = paidSoFar(f, b);
  return {
    id: `terms-${b.id}`,
    opensWith: DRAWN_UP, settled: {
      question: `What does ${name} get on bill ${numberOf(b)}${most === null ? "" : " beyond what the policy allows"}?`, decides: { path: fileOf(b) },
      options: [`What the customer asks for: ${asks}`, most === null ? "No more time and no discount" : `Only what the policy allows: ${most}`],
    },
    held: { must: [leftInWords(f, b), since, ...(paid > 0 ? [inWords(paid, currencyOf(b))] : [])], grows: true },
    inputs: { bill: b.value, still_owed: leftInWords(f, b), owed_since: since, paid_so_far: inWords(paid, currencyOf(b)), receipts: receiptsOf(f).filter((p) => p.value.invoice === b.id).map((p) => p.value), customer_asks: asks, policy_allows: most ?? "no approved policy says" },
  };
});

const planOf = (b: Bill): readonly NonNullable<Bill["value"]["installments"]>[number][] => b.value.installments ?? [];
/** Whether the plan on a bill covers exactly what is still owed on it. */
const covers = (f: Facts, b: Bill): boolean => planOf(b).length > 0 && sum(planOf(b).map((p) => p.amount.value)) === leftOn(f, b);
const contractFor = (b: Bill): Named => ({ type: Contract, subject: withWord({ type: Invoice, id: b.id }, "payment-plan") });
/** Whether somebody already writes the terms up, so both sides would have to agree a change. */
const isWritten = (f: Facts, b: Bill): boolean => { const r = one(f, Request, requestOf(contractFor(b))); return r !== undefined && r.value.status !== "requested"; };
/** The late bills a plan is still to be agreed for, inside what the policy allows. Without a limit no plan is agreed before a person answers. */
export const unplanned = (f: Facts): readonly Talk[] => mostTime(f) === null ? [] : talks(f).ready.filter(({ bill: b }) => !covers(f, b) && !isWritten(f, b));

/** What a person reads before they state the plan. */
export const showPlan = (r: Rec, f: Facts): string => {
  const t = talks(f).ready.find((x) => x.bill.id === r.id);
  return t ? `${t.name} owes ${leftInWords(f, t.bill)} on bill ${numberOf(t.bill)}, due since ${t.since}. They ask: ${t.asks}. The policy allows: ${mostTime(f) ?? "nothing it names"}.` : r.id;
};
/** Why a plan cannot stand: its parts must come to what is owed, in the bill's currency, on days that are not past. */
export const refusePlan = (r: Rec, f: Facts): string | null => {
  const now = billsOf(f).find((b) => b.id === r.id), filled = asKept(Invoice, r);
  if (!now || !filled || !planOf(filled).length) return "each part needs a day and an amount";
  const owed = leftOn(f, now), agreed = sum(planOf(filled).map((p) => p.amount.value)), currency = currencyOf(now);
  if (planOf(filled).some((p) => p.amount.currency !== currency || p.amount.value <= 0)) return `every part must be an amount above zero in ${currency}`;
  if (planOf(filled).some((p) => p.due_date < f.today)) return "a part cannot be due on a day that is past";
  return agreed === owed ? null : `the parts come to ${inWords(agreed, currency)}, and ${inWords(owed, currency)} is owed`;
};

/** The signed terms to ask for: one request for each bill whose plan covers what is owed. */
export const wants = (f: Facts): readonly Want[] => mostTime(f) === null ? [] : talks(f).ready.filter(({ bill: b }) => covers(f, b)).map(({ bill: b, customer, name, word }) => {
  const missed = latePolicy(f)?.value.rules.find((r) => /\bmiss(ed|es|ing)?\b/i.test(r.text))?.text;
  return {
    ...contractFor(b), basis: [`invoice/${b.id}`, `customer/${customer.id}`, `interaction/${word.id}`],
    about: `Write up and get signed what ${name} agreed. It owes ${leftInWords(f, b)} on bill ${numberOf(b)} and pays ${planOf(b).map((p) => `${inWords(p.amount.value, p.amount.currency)} on ${p.due_date}`).join(" and ")}.${missed ? ` ${missed.replace(/\.$/, "")}.` : ""} The customer may still ask for other terms or dispute the bill.`,
  };
});
export const figures = (f: Facts): Figures => ({ "The amount overdue that the arrangement covers": Object.fromEntries(talks(f).ready.map(({ bill: b }) => [b.id, leftOn(f, b)])) });
