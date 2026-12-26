// How much credit a new customer gets on a sale (9.2.1.2): which sales need the question, and what is asked. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import type { Work } from "../../business.ts";
import { inEach } from "../../money.ts";
import { inWords, sum, type Figures } from "../../../figures-and-words.ts";
import { DRAWN_UP, isOpen, type Question } from "../../../open-questions.ts";
import { kept, one, type Kept } from "../../../records-of-a-run.ts";
import { creditPolicy, newCustomerLimit } from "../credit-policy.ts";

/** A sale to a new customer that an offer went out for, with what the question about it needs. */
interface Sale { readonly sale: Kept<Opportunity>; readonly value: NonNullable<Opportunity["value"]>; readonly buyer: Kept<Party> }
/** An offer went out, so the customer may ask to pay later. A sale to a customer on record is judged when they are next reviewed. */
const asksForCredit = ({ value: s }: Kept<Opportunity>): boolean => s.customer === undefined && (s.pipeline_stage === "proposal" || s.pipeline_stage === "negotiation" || s.pipeline_stage === "won");

/** The sales the question can be put for, and what the others lack. */
export const sales = (f: Facts): Work<Sale> => {
  const ready: Sale[] = [], blocked: string[] = [];
  for (const sale of kept(f, Opportunity).filter(asksForCredit)) {
    const value = sale.value.value, buyer = one(f, Party, sale.value.account);
    if (!value) blocked.push(`the sale ${sale.id} has no amount, so no limit can be held against it`);
    else if (!buyer) blocked.push(`nobody recorded the party buying in the sale ${sale.id}`);
    else if (buyer.value.kind === "organization" && !buyer.value.legal_name) blocked.push(`the party ${buyer.id} has no registered name, and credit is given to a legal person`);
    else ready.push({ sale, value, buyer });
  }
  return { ready, blocked };
};

const PER = { "one-time": "", monthly: " a month", annual: " a year" } as const;
/** The questions to have open: one for each sale, with the choices the policy leaves. */
export const questions = (f: Facts): readonly Question[] => sales(f).ready.map(({ sale, value, buyer }) => {
  const policy = creditPolicy(f), limit = newCustomerLimit(policy, value.currency), over = limit !== null && value.amount > limit;
  return {
    id: `credit-${sale.id}`,
    opensWith: DRAWN_UP, settled: {
      question: `How much credit does ${buyer.value.name} get on ${sale.value.title}?`,
      options: [`${inWords(value.amount, value.currency)}${PER[value.cadence]}, the whole sale`, ...(over ? [`${inWords(limit, value.currency)}, the most the policy allows without asking`] : []), "No credit, payment in advance"],
      ...(sale.value.expected_close ? { due: `${sale.value.expected_close}T00:00:00Z` } : {}),
    },
    held: { must: [buyer.value.legal_name ?? buyer.value.name, ...(buyer.value.identifiers ?? []).map((i) => i.value), ...(over ? [String(value.amount)] : [])], grows: true },
    inputs: { sale: sale.value, buyer: buyer.value, policy: policy?.value ?? "no approved credit policy" },
  };
});

/** How far each sale is above or below what the policy grants. Nothing without a limit in its currency. */
export const figures = (f: Facts): Figures => {
  const held = sales(f).ready.flatMap(({ sale, value }) => { const limit = newCustomerLimit(creditPolicy(f), value.currency); return limit === null ? [] : [{ id: sale.id, currency: value.currency, by: sum([value.amount, -limit]) }]; });
  return { "How far the sale is above or below the most the policy lets Naive grant": held.length ? inEach(held.map((h) => h.currency), (c) => Object.fromEntries(held.filter((h) => h.currency === c).map((h) => [h.id, h.by]))) : null };
};
/** Open questions about a sale that is lost. Only a person withdraws a question. */
export const pointless = (f: Facts): readonly string[] => kept(f, Opportunity).filter((s) => s.value.pipeline_stage === "lost" && isOpen(one(f, DecisionRecord, `credit-${s.id}`)))
  .map((s) => `the question credit-${s.id} is about a sale that is lost, so a person can withdraw it`);
