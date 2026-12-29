// 3.5.3.3 "Review RFP/RFQ request": starts the one question of whether to bid on a buyer's formal request, with where our
// answer is strong and where it is weak. 3.5.3.5 adds the choices and puts it to a person.
import { create, modify, own, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, ofOwn, task, type Brief, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { liveCandidates } from "../../../../../engine/decision-candidates.ts";
import { AGENT, citedIn, isUnanswered, withoutProposal, wrongNextAnswer, wrongReasons } from "../../../reasons-and-choices.ts";
import { all, fileOf, refusedIn, verdict } from "../../../what-a-run-reads.ts";
import { BID, notLost, shown, without } from "../what-a-bid-rests-on.ts";

const REASONS = `Read the sale, what our product can do and the open risks. Say where our answer to the buyer's formal request is strong and where it is weak.
Write one reason for each strength, of kind for, and one for each weakness, of kind against. Hold each thing the buyer will judge the offers by against what we can do. When nothing on record shows that we can do it, that is a weakness, and the reason says so in plain words. A capability that is still being built is a weakness until it is live. A risk counts against the bid when it would keep us from what the buyer asks for.
When a risk has new_look_due_since, end its reason with a sentence that says a new look at it is due since that day, with the day as the record writes it.
Each reason is one or two plain sentences that a person understands without opening a record. In citations, name the file of each record it rests on as ref, and the field as locator.
Do not say whether to bid, and do not count or score anything.`;
export const prompts = {
  start: { id: "reviewTheRequest", text: REASONS },
  again: { id: "reviewTheRequestAgain", text: `${REASONS}
The question is there already, and its reasons are shown as stands. When every one of them still holds and none is missing, answer with an empty array. Otherwise write all the reasons again, and keep the ones that still hold word for word.` },
  propose: { id: "proposeAnotherAnswer", text: `A person has answered whether we bid on this buyer's formal request. Their answer stands, and you never change it. Read the reasons they saw, and the sale, what our product can do and the open risks as they are now.
When the answer still fits, answer with an empty array. When what it rested on has changed so that another of their choices fits now, write in proposed the id of that choice as its answer. When a proposed answer is shown and it still fits, answer with an empty array too. When a proposed answer is shown and the person's own answer fits again, write in proposed the id of the person's answer, and the one that waits is taken away.` },
};

const IDS = { ids: [BID] } as const;
const T = { again: "3.5.3.3.N1", start: "3.5.3.3.N2", due: "3.5.3.3.N3", propose: "3.5.3.3.N4" } as const;

const idFor = (o: Opportunity): string => `${BID}-${o.id}`;
/** The moment offers close, as the buyer gave it, or nothing when they gave none. */
const dueOf = (o: Opportunity): Pick<DecisionRecord, "due"> => o.solicitation?.due_at === undefined ? {} : { due: o.solicitation.due_at };
/** The sales with a request to review: a buyer's formal request for an offer, on a sale we said to pursue. */
const toReview = (f: Facts): readonly Opportunity[] => all(f, Opportunity).filter((o) => o.solicitation !== undefined && o.pursuit?.call === "pursue" && notLost(o));
const bidOn = (f: Facts, o: Opportunity): DecisionRecord | undefined => all(f, DecisionRecord).find((d) => d.id === idFor(o));
/** The requests under review whose question is there and `holds`. */
const asked = (f: Facts, holds: (_d: DecisionRecord) => boolean): readonly { readonly o: Opportunity; readonly d: DecisionRecord }[] =>
  toReview(f).flatMap((o) => { const d = bidOn(f, o); return d && holds(d) ? [{ o, d }] : []; });
/** A person can only have picked from choices, so an answer to a question that has none is not one another choice can stand beside. */
const isAnswered = (d: DecisionRecord): boolean => d.status === "decided" && d.candidates !== undefined && d.candidates.length > 0;

const able = (f: Facts): readonly ProductCapability[] => all(f, ProductCapability).filter((c) => c.status !== "retired");
const dangers = (f: Facts): readonly Risk[] => all(f, Risk).filter((r) => r.status !== "closed");
const ableAt = (c: ProductCapability): string => fileOf(ProductCapability, c.id), dangerAt = (r: Risk): string => fileOf(Risk, r.id);
const inputsOf = (f: Facts, o: Opportunity) => ({
  sale: shown(fileOf(Opportunity, o.id), o, "title", "qualification", "solicitation"),
  what_we_can_do: able(f).map((c) => shown(ableAt(c), c, "name", "status")),
  risks: dangers(f).map((r) => ({ ...shown(dangerAt(r), r, "title", "consequence", "status", "review_date"), ...(r.review_date < f.today ? { new_look_due_since: r.review_date } : {}) })),
});

/** What is wrong with a draft of the reasons, or null. */
const poorReasons = (d: Rec, f: Facts): string | null => {
  const reasons = (d.value as DecisionRecord).reasons ?? [], sales = toReview(f).filter((o) => idFor(o) === d.id).map((o) => fileOf(Opportunity, o.id));
  const unready = able(f).filter((c) => c.status !== "live").map(ableAt), late = dangers(f).filter((r) => r.review_date < f.today);
  for (const r of reasons) {
    if (r.kind === "context") return `"${r.claim}" is neither for nor against the bid`;
    if (r.kind === "for" && citedIn([r]).some((x) => unready.includes(x))) return `"${r.claim}" counts a capability that is not live yet as a strength`;
    const silent = late.find((x) => citedIn([r]).includes(dangerAt(x)) && !r.claim.includes(x.review_date));
    if (silent) return `"${r.claim}" does not say that a new look at the risk is due since ${silent.review_date}`;
  }
  return wrongReasons(reasons, [...sales, ...able(f).map(ableAt), ...dangers(f).map(dangerAt)]);
};

const poorProposal = (d: Rec, f: Facts): string | null => {
  const was = asked(f, isAnswered).find((x) => x.d.id === d.id)?.d, draft = d.value as DecisionRecord;
  if (!was) return `${d.id} is no question a person has answered`;
  return draft.proposed?.answer === was.answer ? (was.proposed ? null : "it proposes the answer that stands already") : wrongNextAnswer(draft, was);
};

export const whetherToBid = activity({
  title: "Review RFP/RFQ request",
  entry: { says: "a sale (opportunity) we said to pursue carries the buyer's formal request for an offer", reads: [placeOf(Opportunity)], holds: (f) => toReview(f).length > 0 },
  exit: ofOwn("3.5.3", {
    says: "each formal request on a sale we pursue has its question of whether to bid, with reasons that cite records",
    reads: [Opportunity, DecisionRecord, ProductCapability, Risk].map(placeOf),
    check: (f) => verdict([...refusedIn(f, T.again, T.start, T.propose), ...toReview(f).filter((o) => !bidOn(f, o)?.reasons?.length).map((o) => `nobody has reviewed the request on ${o.id} yet`)],
      "each formal request is reviewed", [without(f, ProductCapability, "what our product can do"), without(f, Risk, "what could go wrong")]),
  }, own(DecisionRecord, IDS.ids)),
  tasks: {
    // What is there is gone through before a new question is written, so no words are gone through in the run that wrote them.
    [T.again]: task.worker.generate({
      title: "Go through the reasons of a question nobody has answered", act: modify(DecisionRecord, ["reasons"], IDS), reads: [Opportunity], mayRead: [ProductCapability, Risk],
      fills: ["id", "reasons"], prompt: prompts.again, refuse: poorReasons,
      each: (f): readonly Brief[] => asked(f, isUnanswered).map(({ o, d }) => ({ about: d.id, inputs: { ...inputsOf(f, o), stands: d.reasons ?? [] } })),
    }),
    [T.start]: task.worker.generate({
      title: "Start the question of whether to bid", act: create(DecisionRecord, "id", IDS), reads: [Opportunity], mayRead: [ProductCapability, Risk],
      fills: ["id", "reasons"], prompt: prompts.start, refuse: poorReasons,
      each: (f): readonly Brief[] => toReview(f).filter((o) => !bidOn(f, o)).map((o) => ({ about: idFor(o), inputs: inputsOf(f, o), fixed: {
        status: "deferred", decides: { record: Opportunity.id, path: fileOf(Opportunity, o.id) }, provenance: { drafted_by: AGENT },
        question: `We already chose to pursue this sale: ${o.title}. Do we also bid on its formal request${o.solicitation?.reference === undefined ? "" : ` ${o.solicitation.reference}`}, for all it asks and by the day it sets?`,
        ...dueOf(o),
      } })),
    }),
    [T.due]: task.code.compute({
      title: "Bring the day the offer is due up to date", act: modify(DecisionRecord, ["due"], IDS), reads: [own(DecisionRecord, IDS.ids), Opportunity],
      compute: (f) => asked(f, isUnanswered).map(({ o, d }) => { const { due: _was, ...rest } = d; return { id: d.id, value: { ...rest, ...dueOf(o) } }; }),
    }),
    [T.propose]: task.worker.generate({
      title: "Put another choice beside an answer that no longer fits", act: modify(DecisionRecord, ["proposed"], IDS), reads: [Opportunity], mayRead: [ProductCapability, Risk],
      fills: ["id", "proposed"], prompt: prompts.propose, refuse: poorProposal,
      each: (f): readonly Brief[] => asked(f, isAnswered).map(({ o, d }) => ({ about: d.id, inputs: { ...inputsOf(f, o), answer: d.answer, answered_on: d.decided_at, choices: liveCandidates(d), reasons_they_saw: d.reasons, proposed: d.proposed } })),
      finish: (d, f) => {
        const answer = (d.value as DecisionRecord).proposed?.answer, was = all(f, DecisionRecord).find((x) => x.id === d.id);
        return { ...d, value: was && answer === was.answer ? withoutProposal(was) : { ...d.value, proposed: { answer, drafted_by: AGENT } } };
      },
    }),
  },
});
