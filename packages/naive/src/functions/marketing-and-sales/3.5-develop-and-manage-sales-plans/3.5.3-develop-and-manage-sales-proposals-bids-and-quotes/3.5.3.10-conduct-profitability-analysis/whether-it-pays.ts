// 3.5.3.10 "Conduct profitability analysis": starts the one question of whether a quote may go out, with a case for each
// choice. 3.5.3.12 completes it and puts it to a person. What the work costs is on no record yet, so no choice is recommended.
import { create, modify, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, task, type Brief, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { besidePersons, BY_US, cashShown, dayOf, fileOf, hasChoices, ISSUE, isOld, isOnTheTable, isOurDraft, isPriced, isUnanswered, of, poorCase, poorChoices, shown, verdict, without, type Choice } from "../what-a-bid-rests-on.ts";

const CASE = `Weigh the price, the payment terms, what has to be true for the price to hold, and our cash. Say how long our own money is in the work before the customer pays, and whether our cash is short.
What the work costs us is not on record, so say that nobody can say yet whether this price pays, and recommend no choice. When no cash is shown, say that our cash was not looked at. When the cash figures are more than a month old, say what they showed and give their day, written as the record writes it. The cash amount is in the smallest unit of its currency. Never write a margin, a share or another sum you worked out.
In evidence, name the file of each record the case rests on.`;
const THREE = `Write three candidates: id send-as-priced, label Send it at this price; id change-first, label Change the price or the work, then ask again; and id withdraw, label Do not send it. In why, make the case for each in a few plain sentences: for change-first, what could be changed so that less of our money is in the work, and for withdraw, what we keep and what we give up.`;
export const prompts = {
  start: { id: "weighTheQuote", text: `Read this quote and our cash. A person will decide whether the quote may go to the customer.
${THREE}
${CASE}` },
  again: { id: "weighTheQuoteAgain", text: `Read this quote and our cash. A person will decide whether the quote may go to the customer. The choices are there already, and are shown as stands. When every word of them still holds, answer with an empty array. Otherwise write all three again, and keep what still holds word for word.
${THREE}
${CASE}` },
  propose: { id: "proposeAnotherChoice", text: `A person has answered whether this quote may go to the customer. Their answer and the choices they saw stand, and you never change them. Read the choices, the quote and our cash as they are now.
When their answer still fits the price and the terms as they are now, answer with an empty array. When a proposed answer is shown and it still fits, answer with an empty array too.
Otherwise write in proposed the id of the choice that fits now as its answer. When none of the choices fits, add one to candidates, with an id that ends in a dash and new_id_ends_in, a label that says what is different now, and its case in why. Give the choices that are there as they are.
${CASE}` },
};

const IDS = { ids: [ISSUE] } as const, CHOICES = ["send-as-priced", "change-first", "withdraw"];
const T = { again: "3.5.3.10.N1", start: "3.5.3.10.N2", propose: "3.5.3.10.N3" } as const, CASH = fileOf(MoneySummary);

const idFor = (q: Quote): string => `${ISSUE}-${q.id}`;
const drafts = (f: Facts): readonly Quote[] => of(f, Quote).filter(isOurDraft), toWeigh = (f: Facts): readonly Quote[] => drafts(f).filter(isPriced);
const questionOn = (f: Facts, q: Quote): DecisionRecord | undefined => of(f, DecisionRecord).find((d) => d.id === idFor(q));
/** The quotes whose question is there and `holds`. */
const asked = (f: Facts, holds: (_d: DecisionRecord) => boolean): readonly { readonly q: Quote; readonly d: DecisionRecord }[] =>
  toWeigh(f).flatMap((q) => { const d = questionOn(f, q); return d && holds(d) ? [{ q, d }] : []; });
const isAnswered = (d: DecisionRecord): boolean => d.status === "decided";

const inputsOf = (f: Facts, q: Quote) => ({ quote: shown(fileOf(Quote, q.id), q, "lines", "total", "terms", "assumptions"), cash: cashShown(of(f, MoneySummary)[0], CASH, f.today) });
const filesFor = (f: Facts, id: string): readonly string[] => [...toWeigh(f).filter((q) => idFor(q) === id).map((q) => fileOf(Quote, q.id)), ...(of(f, MoneySummary).length ? [CASH] : [])];
/** What the case leaves unsaid of old cash figures, or null. */
const silentOnOldCash = (f: Facts, choices: readonly Choice[]): string | null => {
  const [money] = of(f, MoneySummary);
  return money && isOld(money, f.today) && !choices.some((c) => c.why?.includes(dayOf(money.as_of))) ? `our cash was last looked at on ${dayOf(money.as_of)}, and no choice says so` : null;
};
const poorCases = (d: Rec, f: Facts): string | null => {
  const choices = (d.value as DecisionRecord).candidates ?? [];
  return poorChoices(of(f, DecisionRecord).find((x) => x.id === d.id), choices, CHOICES, filesFor(f, d.id)) ?? silentOnOldCash(f, choices);
};

/** The choices a draft adds to the ones the person had. */
const added = (was: DecisionRecord | undefined, d: Rec): readonly Choice[] => ((d.value as DecisionRecord).candidates ?? []).filter((c) => !was?.candidates?.some((x) => x.id === c.id));
const poorProposal = (d: Rec, f: Facts): string | null => {
  const was = asked(f, isAnswered).find((x) => x.d.id === d.id)?.d, fresh = added(was, d), next = (d.value as DecisionRecord).proposed?.answer;
  if (next === undefined) return "proposed does not say which choice fits now";
  if (next === was?.answer) return "it proposes the answer that stands already";
  const stray = fresh.find((c) => c.id !== next);
  if (stray) return `it adds the choice ${stray.id} and does not propose it`;
  const [mine] = fresh;
  if (!mine) return was?.candidates?.some((c) => c.id === next && isOnTheTable(c)) ? null : `${next} is none of the choices`;
  return mine.id.endsWith(`-${f.today}`) ? poorCase(mine, filesFor(f, d.id)) ?? silentOnOldCash(f, [mine]) : `the id of the new choice does not end in -${f.today}`;
};

export const whetherItPays = activity({
  title: "Conduct profitability analysis",
  entry: { says: "a quote of ours that has not gone out has a total and a price on every line, which whoever prices the work (3.5.3.9) is asked for", reads: [placeOf(Quote)], holds: (f) => toWeigh(f).length > 0 },
  exit: {
    says: "each priced quote of ours has its question of whether it may go out, with a case for each choice",
    reads: [Quote, DecisionRecord, MoneySummary].map(placeOf),
    check: (f) => {
      const unpriced = drafts(f).filter((q) => !isPriced(q)).map((q) => q.id);
      return verdict(f, [T.again, T.start, T.propose], toWeigh(f).filter((q) => { const d = questionOn(f, q); return !d || !hasChoices(d, CHOICES); }).map((q) => `nobody has weighed quote ${q.id} yet`), "each priced quote is weighed",
        [without(f, MoneySummary, "what cash we have"), unpriced.length ? `${unpriced.join(", ")} waits for whoever prices the work, because its price is not whole` : null]);
    },
  },
  tasks: {
    // What is there is gone through before a new question is written, so no words are gone through in the run that wrote them.
    [T.again]: task.worker.generate({
      title: "Go through the choices of a question nobody has answered", act: modify(DecisionRecord, ["candidates"], IDS), reads: [DecisionRecord, Quote], mayRead: [MoneySummary],
      fills: ["id", "candidates"], prompt: prompts.again, refuse: poorCases,
      each: (f): readonly Brief[] => asked(f, isUnanswered).map(({ q, d }) => ({ about: d.id, inputs: { ...inputsOf(f, q), stands: d.candidates ?? [] } })),
      finish: (d, f) => ({ ...d, value: { ...d.value, candidates: besidePersons(of(f, DecisionRecord).find((x) => x.id === d.id), (d.value as DecisionRecord).candidates ?? []) } }),
    }),
    [T.start]: task.worker.generate({
      title: "Start the question of whether a quote may go out", act: create(DecisionRecord, "id", IDS), reads: [Quote], mayRead: [MoneySummary, DecisionRecord],
      fills: ["id", "candidates"], prompt: prompts.start, refuse: poorCases,
      each: (f): readonly Brief[] => toWeigh(f).filter((q) => !questionOn(f, q)).map((q) => ({ about: idFor(q), inputs: inputsOf(f, q), fixed: {
        question: `May quote ${q.id} go to the customer?`, decides: { record: Quote.id, path: fileOf(Quote, q.id) }, status: "deferred", provenance: { drafted_by: BY_US },
      } })),
      finish: (d) => ({ ...d, value: { ...d.value, candidates: besidePersons(undefined, (d.value as DecisionRecord).candidates ?? []) } }),
    }),
    [T.propose]: task.worker.generate({
      title: "Put the choice that fits now beside an answer", act: modify(DecisionRecord, ["candidates", "proposed"], IDS), reads: [DecisionRecord, Quote], mayRead: [MoneySummary],
      fills: ["id", "candidates", "proposed"], prompt: prompts.propose, refuse: poorProposal,
      each: (f): readonly Brief[] => asked(f, isAnswered).map(({ q, d }) => ({ about: d.id, inputs: { ...inputsOf(f, q), answer: d.answer, answered_on: d.decided_at, choices: d.candidates, proposed: d.proposed, new_id_ends_in: f.today } })),
      finish: (d, f) => {
        const was = of(f, DecisionRecord).find((x) => x.id === d.id);
        return { ...d, value: { ...d.value, candidates: [...(was?.candidates ?? []), ...added(was, d).map((c) => ({ ...c, proposed_by: BY_US }))], proposed: { answer: (d.value as DecisionRecord).proposed?.answer, drafted_by: BY_US } } };
      },
    }),
  },
});
