// Asking marketing and sales, who keep the customer record, to stop or restore a customer's credit (9.2.1.7), once a
// person has decided it. A person's decision is the only thing that starts one. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { E9_2_1_7 } from "../../../handles.ts";
import type { Work } from "../../business.ts";
import { currencyOf, inEach } from "../../money.ts";
import { openOf, requestOf, type Want } from "../../../asks-for-records.ts";
import { inWords, says, sum, type Figures } from "../../../figures-and-words.ts";
import { kept, type Kept } from "../../../records-of-a-run.ts";
import { billsOf, dueOf, leftInWords, leftOn, maybePaidBy, numberOf, type Bill } from "../../receivables.ts";
import { amountIn, creditDecisions } from "../credit-policy.ts";

export const FROM: string = E9_2_1_7;
/** The record types it asks for. */
export const ASKS_FOR = [Customer] as const;
/** One decision to carry out, for one customer, with the bills they have not paid. */
interface Change { readonly decision: Kept<DecisionRecord>; readonly customer: Kept<Customer>; readonly stops: boolean; readonly unpaid: readonly Bill[] }
const words = (d: Kept<DecisionRecord>): string => d.value.answer ?? "";
/** Whether an answer asks nothing of the customer record: the credit stays, goes up or down, or was given as an amount or refused. That record says only whether credit is stopped. */
const leavesItAs = (d: Kept<DecisionRecord>): boolean => /^(keep|raise|lower|no credit)\b/i.test(words(d)) || amountIn(words(d)) !== undefined;
/** The newest decision about each customer, and any about a customer nobody recorded. */
const newest = (f: Facts): readonly { readonly decision: Kept<DecisionRecord>; readonly customer: Kept<Customer> | undefined }[] => {
  const customers = kept(f, Customer).filter((c) => c.value.name), named = (d: Kept<DecisionRecord>) => customers.find((c) => says(d.value.question, c.id));
  return kept(f, DecisionRecord).filter((d) => d.value.status === "decided" && /\bcredit\b/i.test(d.value.question) && !leavesItAs(d))
    .map((decision) => ({ decision, customer: named(decision) })).filter(({ decision, customer }) => !customer || creditDecisions(f, customer.id)[0]?.id === decision.id);
};

/** The decisions that can be carried out, and what the others lack. */
export const changes = (f: Facts): Work<Change> => {
  const ready: Change[] = [], blocked: string[] = [], standing = billsOf(f);
  for (const { decision, customer } of newest(f)) {
    const stops = /^stop\b/i.test(words(decision)), own = standing.filter((b) => b.value.customer === customer?.id), open = own.filter((b) => leftOn(f, b) > 0), unpaid = open.filter((b) => b.value.status !== "disputed");
    const sent = kept(f, Invoice).some(({ value: b }) => b.direction === "issued" && b.customer === customer?.id), loose = unpaid.flatMap((b) => maybePaidBy(f, b));
    if (!stops && !/^restore\b/i.test(words(decision))) blocked.push(`the answer to ${decision.id} says neither stop nor restore`);
    else if (!customer) blocked.push(`the decision ${decision.id} names no customer on record with a name`);
    else if (sent && !own.length) blocked.push(`every bill to ${customer.id} was cancelled, so the reason for ${decision.id} is gone`);
    else if (open.length && !unpaid.length) blocked.push(`every unpaid bill of ${customer.id} is in dispute, so nothing says yet what they must pay`);
    else if (loose.length) blocked.push(`the payment ${[...new Set(loose.map((p) => p.id))].join(", ")} names no bill, and ${customer.id} may have made it`);
    else ready.push({ decision, customer, stops, unpaid });
  }
  return { ready, blocked };
};

/** What a customer must pay, in each currency they owe in. */
const mustPay = (f: Facts, unpaid: readonly Bill[]) => inEach(unpaid.map(currencyOf), (c) => sum(unpaid.filter((b) => currencyOf(b) === c).map((b) => leftOn(f, b))));
const sumInWords = (f: Facts, unpaid: readonly Bill[]): string => [...new Set(unpaid.map(currencyOf))].toSorted().map((c) => inWords(sum(unpaid.filter((b) => currencyOf(b) === c).map((b) => leftOn(f, b))), c)).join(" and ");
const about = (f: Facts, { decision, customer, stops, unpaid }: Change): string => {
  const why = (decision.value.reasons ?? []).map((r) => r.claim.replace(/\.$/, "")).join(". ") || `the decision ${decision.id}`;
  const bills = unpaid.map((b) => `${numberOf(b)}, ${dueOf(f, b) ? `due ${dueOf(f, b)}` : "with no due day"}, ${leftInWords(f, b)}`).join("; ");
  const owed = unpaid.length ? ` Unpaid: ${bills}. The credit can come back once ${sumInWords(f, unpaid)} is paid.` : " No bill is unpaid.";
  return `${stops ? "Stop" : "Restore"} the credit of ${customer.value.name} (${customer.id}). Why: ${why}.${stops ? owed : ""}`;
};
/** One request for each decision, so a later decision about the same customer is asked for on its own. */
export const wants = (f: Facts): readonly Want[] => changes(f).ready.map((c) => ({
  type: Customer, subject: { type: DecisionRecord, id: c.decision.id }, about: about(f, c), basis: [`decision-record/${c.decision.id}`, ...c.unpaid.map((b) => `invoice/${b.id}`)],
}));

export const figures = (f: Facts): Figures => ({ "What the customer must pay for credit to come back": Object.fromEntries(changes(f).ready.filter((c) => c.stops).map((c) => [c.customer.id, mustPay(f, c.unpaid)])) });
/** Requests nobody has answered whose decision no longer stands. Only a person withdraws one, or says whether to restore the credit. */
export const pointless = (f: Facts): readonly string[] => {
  const wanted = new Set(wants(f).map(requestOf)), held = new Set(changes(f).blocked.length ? openOf(f, { from: FROM, types: ASKS_FOR }).map((r) => r.id) : []);
  return openOf(f, { from: FROM, types: ASKS_FOR }).filter((r) => !wanted.has(r.id) && !held.has(r.id)).map((r) => `the request ${r.id} rests on a decision that no longer stands, so a person can withdraw it`);
};
