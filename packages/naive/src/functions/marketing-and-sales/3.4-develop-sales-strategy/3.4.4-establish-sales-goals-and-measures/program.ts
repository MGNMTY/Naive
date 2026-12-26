// marketing-and-sales 3.4.4 "Establish sales goals and measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// The process has no activities of its own, so its work is written here as two, to the specification beside the element
// (`what-it-writes.ts`). Strategy owns goals, so the first asks for one in a request and writes no goal. The second opens
// the one question on how sales are measured, which a person settles.

import { e3_4_4 } from "./element.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { activity, process, task } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { AGENT, besideTheirs, DRAFTED } from "../../reasons-and-choices.ts";
import { always, drafted, nothingWrong } from "../../what-a-run-reads.ts";
import { NO_GOAL, NO_NUMBER, SALES_GOALS, goalRequests, goalsBasis, goalsDraftProblem, goalsInputs, goalsProblem, requestToRaise, requestToRedraw } from "./sales-goals.ts";
import { ACTS, ANSWERS, MEASURES, UNNAMED, measuresDecision, measuresEvidence, measuresInputs, measuresProblem, measuresQuestion, needsNewWording, newWordingInputs, newWordingProblem } from "./sales-measures.ts";

const READING = `When goal_with_a_target is given, set the reading of at least one measure against the target of that goal, named by its id, such as less than half of it won three months before its date. Never write the target itself or any other sum of money. When goal_with_a_target is null, name no goal and set the reading against the measure's own earlier readings, such as a quarter with nothing won. When owner is given, say "<owner> ${ANSWERS}." with the owner as it is given. When it is null, say "${UNNAMED}."`;

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  askForGoal: {
    id: "askForGoal",
    text: `Sales needs a goal, and Strategy keeps the goals. Write about: what is asked of Strategy, in plain sentences. When goal has a target, ask for a sales goal: to win what the goal, named by its id, still needs to reach its target by its date. Write the target as the currency code, a space and the amount, and the date as it is given. Say that it is measured by the value of won opportunities, and by selling which products, each by its name, or "whatever is sold" when products is empty. Then write one sentence that holds the words in say as they stand and tells what they mean here: when the sales in hand fall short or there are none, that more has to be found; when they would reach the target, that every open one has to be won. "What is won and what is open on the opportunities named beside it" is how to speak of the sales in hand. Name each opportunity in not_counted by its id, say why, and say that it is not counted. Do not write how much is missing or any sum but the target, because that moves with every sale. When goal is null, ask for a goal for selling the products, with a number and a date, and say that "${NO_GOAL} says what sales have to bring, so ${NO_NUMBER}." When goal has no target, ask for what it lacks: name the goal by its id, say each thing in lacks in those words, and that ${NO_NUMBER}. In both of these write no sum of money and nothing about the opportunities.`,
  },
  offerMeasures: {
    id: "offerMeasures",
    text: `A person is to choose how the business tells how its sales are doing. Write at least two sets of measures to choose from, the first with one measure and each of the others with more or with different ones. Use only what can be counted from the opportunities: their stage, the day they came and the value of each. A label begins with the name of its first measure and a colon. It says for each measure how it is worked out, in what unit, how often it is read, and, in the words "${ACTS}", the reading at which something is done. ${READING} Give each choice an id of its own in lower case words joined by hyphens, a label, why, which says what this set shows and what it costs to keep, and proposed_by with kind agent. Do not recommend one, because a person decides.`,
  },
  offerNewWording: {
    id: "offerNewWording",
    text: `A person chose how sales are measured, and since then the business goal or who owns it has changed. Their choice stands. Write proposed with answer: the same choice in new wording, for them to approve or leave. Keep the words in chosen as they stand, and change only what they say of the goal and of who answers for the measure. It has to say "${ACTS}". ${READING} Set drafted_by with kind agent. Do not choose another measure.`,
  },
} as const;

export const program = process(e3_4_4, {
  title: "Establish sales goals and measures",
  // One try, because what is missing after it is a person's: an answer to the request, or a choice.
  maxTries: 1,
  activities: {
    "3.4.4.N1": activity({
      title: "Ask Strategy for the sales goal",
      entry: always,
      exit: nothingWrong("Strategy is asked for the sales goal of this year, by the business goal and the opportunities as they are", [Goal, Opportunity, Product, Request], (f) => {
        const raise = requestToRaise(f), old = requestToRedraw(f);
        return [...(raise === null ? [] : [`no request ${raise} is there`]), ...(old ? [`${old.id}: ${goalsProblem(old.about, f) ?? "it rests on other records now"}`] : [])];
      }),
      tasks: {
        "3.4.4.N1.N1": task.worker.generate({
          title: "Ask for a sales goal", act: create(Request, "id", { ids: [SALES_GOALS] }), reads: [], mayRead: [Goal, Opportunity, Product, Request], fills: ["id", "about"], prompt: prompts.askForGoal,
          each: (f) => { const id = requestToRaise(f); return id === null ? [] : [{ about: id, inputs: goalsInputs(f), fixed: { wants: Goal.id, from: "3.4.4", basis: goalsBasis(f), raised: f.today, status: "requested" } }]; },
          refuse: (r, f) => goalsDraftProblem(drafted(Request, r).about, f),
        }),
        "3.4.4.N1.N2": task.worker.generate({
          title: "Bring a request nobody has answered up to date", act: modify(Request, ["about", "basis"], { ids: [SALES_GOALS] }), reads: [Request], mayRead: [Goal, Opportunity, Product], fills: ["id", "about"], prompt: prompts.askForGoal,
          each: (f) => { const old = requestToRedraw(f); return old ? [{ about: old.id, inputs: goalsInputs(f), fixed: { basis: goalsBasis(f) } }] : []; },
          refuse: (r, f) => goalsDraftProblem(drafted(Request, r).about, f),
          // Only what it rests on is another set: the words a person may be reading stay when they still hold.
          finish: (r, f) => { const was = goalRequests(f).at(-1); return was && goalsDraftProblem(was.about, f) === null ? { ...r, value: { ...r.value, about: was.about } } : r; },
        }),
      },
    }),
    "3.4.4.N2": activity({
      title: "Ask how sales are to be measured",
      entry: always,
      exit: nothingWrong("the business has its question on the sales measures, and its wording names the goal and the owner there are", [Goal, DecisionRecord], (f) => {
        const d = measuresDecision(f), wrong = d?.status === "open" ? measuresProblem(d, f) : null;
        return !d ? [`no decision ${MEASURES} is there`] : [...(wrong === null ? [] : [`${d.id}: ${wrong}`]), ...(needsNewWording(f) ? [`${d.id} offers no wording for the goal and its owner as they are now`] : [])];
      }),
      tasks: {
        "3.4.4.N2.N1": task.worker.generate({
          title: "Ask which measures to keep", act: create(DecisionRecord, "id", { ids: [MEASURES] }), reads: [], mayRead: [Goal, DecisionRecord], fills: ["id", "candidates"], prompt: prompts.offerMeasures,
          each: (f) => measuresDecision(f) ? [] : [{ about: MEASURES, inputs: measuresInputs(f), fixed: { id: MEASURES, question: measuresQuestion, status: "open", decides: { record: "metric" }, provenance: DRAFTED } }],
          refuse: (r, f) => measuresProblem(drafted(DecisionRecord, r), f),
          finish: (r, f) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), undefined, () => ({ evidence: measuresEvidence(f) })) } }),
        }),
        "3.4.4.N2.N2": task.worker.generate({
          title: "Bring the open question up to date", act: modify(DecisionRecord, ["candidates"], { ids: [MEASURES] }), reads: [DecisionRecord], mayRead: [Goal], fills: ["id", "candidates"], prompt: prompts.offerMeasures,
          each: (f) => { const d = measuresDecision(f); return d?.status === "open" && measuresProblem(d, f) !== null ? [{ about: MEASURES, inputs: { ...measuresInputs(f), choices_now: d.candidates }, fixed: { id: MEASURES } }] : []; },
          refuse: (r, f) => measuresProblem(drafted(DecisionRecord, r), f),
          finish: (r, f) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), measuresDecision(f), () => ({ evidence: measuresEvidence(f) })) } }),
        }),
        "3.4.4.N2.N3": task.worker.generate({
          title: "Offer the choice a person made in new wording", act: modify(DecisionRecord, ["proposed"], { ids: [MEASURES] }), reads: [DecisionRecord], mayRead: [Goal], fills: ["id", "proposed"], prompt: prompts.offerNewWording,
          each: (f) => { const d = needsNewWording(f); return d ? [{ about: MEASURES, inputs: newWordingInputs(f, d), fixed: { id: MEASURES } }] : []; },
          refuse: (r, f) => newWordingProblem(drafted(DecisionRecord, r), f),
          finish: (r) => ({ ...r, value: { ...r.value, proposed: { answer: drafted(DecisionRecord, r).proposed?.answer ?? "", drafted_by: AGENT } } }),
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Handoff],
});
