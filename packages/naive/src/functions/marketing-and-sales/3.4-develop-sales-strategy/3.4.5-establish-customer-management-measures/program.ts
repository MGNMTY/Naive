// marketing-and-sales 3.4.5 "Establish customer management measures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// The process has no activities of its own, so its work is written here as one, to the specification beside the element
// (`what-it-writes.ts`): one question on the measures, which a person settles. The figures are worked out by 3.3.5.

import { e3_4_5 } from "./element.ts";
import { ACTS, CASES, MEASURES, NO_NEED, NO_TARGET, TARGET, customerDecision, customerEvidence, customerInputs, customerProblem, measuresQuestion, needsNewTarget, newTargetInputs, newTargetProblem, withNewTarget } from "./customer-measures.ts";
import { listWhatTheRecordsCanCountRule } from "./what-the-records-can-count.ts";
import { create, modify, own } from "../../../../engine/program/acts.ts";
import { activity, ofOwn, process, task } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { besideTheirs, DRAFTED } from "../../reasons-and-choices.ts";
import { always, drafted, nothingWrong } from "../../what-a-run-reads.ts";

const LABEL = `A label begins with the name of its first measure and a colon. It says for each measure how it is worked out and from which records, in what unit, how often it is read, and, in the words "${ACTS}", the reading at which something is done. When a need in segments gives a time or an amount for a measure, say "${TARGET}" and that time or amount, in hours when it is a time to answer. When none does, say "${NO_TARGET}" and set the reading against the measure's own earlier readings. Never make up a target.`;
const WHY = `In why, say what the customers of each segment need, by the name of the segment and in the words of its needs as they stand, but for the first capital. When segments is empty, say "${NO_NEED}, so no target is proposed." Then say the words in say_of_cases as they stand, and when they are not "${CASES.timed}", that there is nothing to count until that changes.`;

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  offerMeasures: {
    id: "offerMeasures",
    text: `A person is to choose how the business tells how well its customers are kept. Write at least two sets of measures to choose from, the first with one measure and each of the others with more or with different ones. Use only what records can show: when a support case was opened and when it got its first response, and who ordered again by the sales orders. ${LABEL} ${WHY} Then say what this set shows that another does not. Give each choice an id of its own in lower case words joined by hyphens, a label, why, and proposed_by with kind agent. Do not recommend one, because a person decides.`,
  },
  offerNewTarget: {
    id: "offerNewTarget",
    text: `A person chose how the keeping of customers is measured, and since then what customers need has changed. Their choice stands. Write one choice for them to approve or leave: the same measures as in chosen, in the same words, with the target and the reading the new needs give. ${LABEL} ${WHY} Give the choice an id of its own in lower case words joined by hyphens, a label, why, and proposed_by with kind agent. Do not write any other choice and do not advise a different one.`,
  },
} as const;

export const program = process(e3_4_5, {
  title: "Establish customer management measures",
  // One try, because what is missing after it is a person's choice.
  maxTries: 1,
  activities: {
    "3.4.5.N1": activity({
      title: "Ask how the keeping of customers is to be measured",
      entry: always,
      exit: ofOwn("3.4.5", nothingWrong("the business has its question on the customer measures, and its choices rest on what customers need and on the cases as they are", [Segment, SupportCase, DecisionRecord], (f) => {
        const d = customerDecision(f), wrong = d?.status === "open" ? customerProblem(d, f) : null;
        return !d ? [`no decision ${MEASURES} is there`] : [...(wrong === null ? [] : [`${d.id}: ${wrong}`]), ...(needsNewTarget(f) ? [`${d.id} offers no choice for what customers need now`] : [])];
      }), own(DecisionRecord, [MEASURES])),
      tasks: {
        "3.4.5.N1.N1": task.worker.generate({
          title: "Ask which measures to keep", act: create(DecisionRecord, "id", { ids: [MEASURES] }), reads: [], mayRead: [Segment, SupportCase], fills: ["id", "candidates"], prompt: prompts.offerMeasures,
          each: (f) => customerDecision(f) ? [] : [{ about: MEASURES, inputs: customerInputs(f), fixed: { id: MEASURES, question: measuresQuestion, status: "open", decides: { record: "metric" }, provenance: DRAFTED } }],
          refuse: (r, f) => customerProblem(drafted(DecisionRecord, r), f),
          finish: (r, f) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), undefined, () => ({ evidence: customerEvidence(f) })) } }),
        }),
        "3.4.5.N1.N2": task.worker.generate({
          title: "Bring the open question up to date", act: modify(DecisionRecord, ["candidates"], { ids: [MEASURES] }), reads: [], mayRead: [Segment, SupportCase], fills: ["id", "candidates"], prompt: prompts.offerMeasures,
          each: (f) => { const d = customerDecision(f); return d?.status === "open" && customerProblem(d, f) !== null ? [{ about: MEASURES, inputs: { ...customerInputs(f), choices_now: d.candidates }, fixed: { id: MEASURES } }] : []; },
          refuse: (r, f) => customerProblem(drafted(DecisionRecord, r), f),
          finish: (r, f) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), customerDecision(f), () => ({ evidence: customerEvidence(f) })) } }),
        }),
        "3.4.5.N1.N3": task.worker.generate({
          title: "Offer the choice a person made with its new target", act: modify(DecisionRecord, ["candidates", "proposed"], { ids: [MEASURES] }), reads: [Segment], mayRead: [SupportCase], fills: ["id", "candidates"], prompt: prompts.offerNewTarget,
          each: (f) => { const d = needsNewTarget(f); return d ? [{ about: MEASURES, inputs: newTargetInputs(f, d), fixed: { id: MEASURES } }] : []; },
          refuse: (r, f) => newTargetProblem(drafted(DecisionRecord, r), f),
          finish: (r, f) => ({ ...r, value: withNewTarget(drafted(DecisionRecord, r), f) }),
        }),
      },
    }),
  },
  unplaced: [listWhatTheRecordsCanCountRule],
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
});
