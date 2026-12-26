// The talk over a bill a customer says is wrong (9.2.5.4): one meeting for each open question, and what was said there that
// the question should rest on. Once a person has answered the question there is nothing left to talk over. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import type { Work } from "../../business.ts";
import { inOneOrEach } from "../../money.ts";
import { sum, type Figures } from "../../../figures-and-words.ts";
import { isOpen, type Question } from "../../../open-questions.ts";
import { one, type Kept } from "../../../records-of-a-run.ts";
import { saidOn, type Plan } from "../../meetings.ts";
import { numberOf } from "../../receivables.ts";
import { judgeable, nameOf, QUESTIONS, waysFor, type Dispute } from "../disputes.ts";

export const IDS = "disputed-";
interface Talk extends Dispute { readonly question: Kept<DecisionRecord>; readonly meeting: string }

/** The bills to talk over, and the ones whose question gives nothing to talk about. */
export const talks = (f: Facts): Work<Talk> => {
  const { ready: all, blocked } = judgeable(f), ready: Talk[] = [], lacks = [...blocked];
  for (const d of all) {
    const name = nameOf(f, d), question = one(f, DecisionRecord, `${QUESTIONS}${name}`);
    if (!question || question.value.status === "withdrawn") lacks.push(`nobody asks what to do about the invoice ${numberOf(d.bill)}`);
    else if (isOpen(question) && !question.value.candidates?.length) lacks.push(`the question ${question.id} puts no way to settle the bill forward`);
    else if (isOpen(question)) ready.push({ ...d, question, meeting: `${IDS}${name}` });
  }
  return { ready, blocked: lacks };
};
export const plans = (f: Facts): readonly Plan[] => talks(f).ready.map((t) => ({
  id: t.meeting, title: `Disputed bill ${numberOf(t.bill)}`, goal: "Agree how to settle the disputed bill", outcome_expected: ["An answer on the bill, with its reasons"],
  items: [{ id: t.bill.id, title: t.said.value.summary, decisions: [t.question.id] }],
}));
/** What each open question should rest on after its meeting: everything that was said, and the cause customer service found. */
export const heard = (f: Facts): readonly Question[] => talks(f).ready.flatMap(({ bill, said, question, meeting }) => {
  const notes = saidOn(one(f, Meeting, meeting), bill.id), cause = said.value.root_cause ?? "";
  return notes.length ? [{ id: question.id, settled: {}, held: { must: [...notes.map((n) => n.text), cause], grows: true }, inputs: { question: question.value.question, reasons_so_far: question.value.reasons ?? [], said_in_the_meeting: notes, customer_service_found: cause } }] : [];
});
/** What the bill comes to after each way its question puts forward. A way that names no line of the bill has no amount. */
export const figures = (f: Facts): Figures => {
  const { ready } = talks(f), each = ({ bill, question }: Talk) => Object.fromEntries((question.value.candidates ?? []).flatMap((c) => { const w = waysFor(bill).find((x) => x.id === c.id); return w ? [[c.id, sum([bill.value.payable_amount.value, w.change])]] : []; }));
  return { "What the bill comes to after each way of settling it": ready.length ? inOneOrEach(ready, (t) => t.bill.id, ([t]) => t ? each(t) : {}) : null };
};
