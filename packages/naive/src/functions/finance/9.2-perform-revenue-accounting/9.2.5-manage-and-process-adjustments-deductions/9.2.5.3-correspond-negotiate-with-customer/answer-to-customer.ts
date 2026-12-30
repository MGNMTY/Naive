// The answer a customer gets about a bill they say is wrong (9.2.5.3). Customer service talks to the customer, so finance
// asks them to pass on what a person settled, or that the bill was cancelled. Nothing is offered before that. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import type { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import type { Request } from "../../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { E9_2_5_3 } from "../../../handles.ts";
import type { Work } from "../../business.ts";
import { currencyOf } from "../../money.ts";
import type { Want } from "../../../asks-for-records.ts";
import { inWords } from "../../../figures-and-words.ts";
import { kept, type Kept } from "../../../records-of-a-run.ts";
import { disputes, isCancelled, isLetGo, settledOn, type Dispute } from "../disputes.ts";

export const FROM: string = E9_2_5_3;
interface Answer extends Dispute { readonly number: string; readonly decision: Kept<DecisionRecord> | undefined; readonly offer: string; readonly why: readonly string[] }

/** What was chosen, in words: the label of the way chosen, or the answer as the person wrote it. */
const offerIn = (d: DecisionRecord | undefined): string => d?.candidates?.find((c) => c.id === d.answer)?.label ?? d?.answer ?? "";
/** The reasons a customer may hear: the ones for the choice. What only weighs on our side, such as our limits, stays with us. */
const reasonsIn = (d: DecisionRecord | undefined): readonly string[] => (d?.reasons ?? []).filter((r) => r.kind === "for").map((r) => r.claim.replace(/\.$/, ""));

/** The customers who can be answered, and what the others wait for. One who let the complaint go waits for nothing. */
export const answers = (f: Facts): Work<Answer> => {
  const { ready: all, blocked } = disputes(f), ready: Answer[] = [], lacks = [...blocked];
  for (const d of all.filter((x) => !isLetGo(x.said))) {
    const decision = settledOn(f, d), offer = offerIn(decision?.value), why = reasonsIn(decision?.value), number = d.bill.value.invoice_number;
    if (!number) lacks.push(`the invoice ${d.bill.id} has no number to name it by`);
    else if (d.said.value.status === "waiting-on-customer") lacks.push(`the customer has not said yet what exactly is wrong in the case ${d.said.id}`);
    else if (!isCancelled(d.bill) && !decision) lacks.push(`nobody settled yet what to do about the invoice ${number}`);
    else if (!isCancelled(d.bill) && !(offer && why.length)) lacks.push(`the decision ${decision?.id ?? ""} does not say what is offered and why`);
    else ready.push({ ...d, number, decision, offer, why });
  }
  return { ready, blocked: lacks };
};
const sentence = (s: string): string => /[.?!]$/.test(s) ? s : `${s}.`;
const wordsFor = ({ bill, number, offer, why }: Answer): string => isCancelled(bill)
  ? `Bill ${number} was cancelled, so nothing is owed on it.`
  : `The bill is ${number}, for ${inWords(bill.value.payable_amount.value, currencyOf(bill))}. We offer: ${sentence(offer)} Our reasons: ${why.join(". ")}.`;
/** One request for each case: the same case is never answered twice. */
export const wants = (f: Facts): readonly Want[] => answers(f).ready.map((a) => ({
  type: SupportCase, subject: { type: SupportCase, id: a.said.id }, basis: [...(a.decision ? [`decision-record/${a.decision.id}`] : []), `support-case/${a.said.id}`, `invoice/${a.bill.id}`],
  about: `Answer the customer, who said: ${sentence(a.said.value.summary)} ${wordsFor(a)}`,
}));
/** Whether the customer let go of the complaint an open request was to answer. */
export const isWithdrawn = ({ value: r }: Kept<Request>, f: Facts): boolean => kept(f, SupportCase).some((c) => isLetGo(c) && r.basis?.includes(`support-case/${c.id}`));
