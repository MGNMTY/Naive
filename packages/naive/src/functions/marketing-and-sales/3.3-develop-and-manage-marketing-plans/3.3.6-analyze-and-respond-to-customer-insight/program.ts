// marketing-and-sales 3.3.6 "Analyze and respond to customer insight". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_6 } from "./element.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { offers, proposal, raisedUnder, reviewWrong, toMend, toMendAgain, toQuestionAnswer, toReview, toWeighAgain, wrongMend, wrongProposal, wrongReview } from "./3.3.6.5-monitor-effectiveness-of-personalized-offers-and-adjust-offers-accordingly/offer-review.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  offerReasons: {
    id: "offerReasons",
    text: "A person will decide whether to keep, change or drop one offer that is fitted to a customer. Write only the reasons of that decision. First, one reason of kind context that says who the offer is for, from its field when, citing the price list with the locator offer_rules. Then say whether it is used. When orders are shown, give a reason for the offer that names an order that used it and the day it was placed, citing that order with the locator adjustments. When none is shown, give a reason against it that says no order on record has used it, citing the price list with the locator offer_rules. Then read each exchange, case and tester's answers. Leave out every one that does not itself speak of this offer: a complaint that could be about anything is not about the offer. For each one that does, give one reason, for or against as its words fall, citing it with the locator outcome, summary or answers. Name each record by the ref you were given. Never write a count or a share of anything: name the records. Every number you do write must be one you were shown, as it was shown. Name no person. When reasons_now is there, keep word for word every reason that still holds and change only what no longer does. Write one short, plain sentence for each claim.",
  },
  offerFault: {
    id: "offerFault",
    text: "The cases and testers' answers below were held against one offer. Say what has to be mended. When something about the offer that should work does not, write a request that wants a bug. When what is asked for does not exist yet, write one that wants a requirement. Write at most one of each, under the id you were given for its kind, with the fields id, wants and about. In about, say in one plain sentence what is broken or missing, name the offer by its id, and cover every fault of that kind. Read asked_already first: write a request of a kind only for what no request of that kind there says already. Answer with an empty array when nothing is broken or missing, or when all of it was asked for already. Say what was met and never guess at a cause. Name no person and write no number you were not shown.",
  },
  offerFaultAgain: {
    id: "offerFaultAgain",
    text: "A request to mend one offer waits for its answer, and the cases and testers' answers it rests on may have changed. Write its field about again: in one plain sentence, what is broken when it wants a bug, or missing when it wants a requirement. Name the offer by its id and cover every fault of that kind. Keep request_now word for word when it still says exactly that. Say what was met and never guess at a cause. Name no person and write no number you were not shown.",
  },
  offerAnswerAgain: {
    id: "offerAnswerAgain",
    text: "A person has decided whether to keep, change or drop this offer, and the decision stands. Read the reasons they had then beside what the records say now. When something on record now that the reasons did not say speaks against the answer, write the record with one field, proposed, whose answer is the option that now fits better, in the words of the options. A person approves it or not. Answer with an empty array when the records say nothing new, or nothing against the answer. When waiting_answer is there, write it again if it still fits.",
  },
} as const;

/** The questions and the requests of 3.3.6.5 in this process, by how their ids begin. */
const REVIEWS = { ids: ["offer-review-"] as [string] }, MENDS = { ids: ["wants-bug-", "wants-requirement-"] as [string, string] };
/** What may speak of an offer. The question is put without any of them, so none is waited for. */
const HEARD = [SalesOrder, Interaction, SupportCase, ValidationFeedback];

export const program = process(e3_3_6, {
  title: "Analyze and respond to customer insight",
  activities: {
    "3.3.6.1": activity({
      title: "Monitor and respond to social media activity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.2": activity({
      title: "Analyze customer website activity",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.3": activity({
      title: "Analyze customer purchase patterns",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.4": activity({
      title: "Develop business rules to provide personalized offers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.6.5": activity({
      title: "Monitor effectiveness of personalized offers and adjust offers accordingly",
      entry: needs("an approved price list holds an offer rule that is in force", [PriceList], (f) => offers(f).length > 0),
      exit: nothingWrong("each offer in force has a question about it this month or one that still waits, whose reasons rest on the records there are, and each request to mend one names what it rests on", [PriceList, DecisionRecord, Request], reviewWrong("3.3.6.5.N1", "3.3.6.5.N2", "3.3.6.5.N3", "3.3.6.5.N4", "3.3.6.5.N5")),
      // The question comes before the request, because the request is raised from what the question holds against the offer.
      // In each pair what is there is brought up to date before anything new is drafted, so nothing is drafted twice in one run.
      tasks: {
        "3.3.6.5.N1": task.worker.generate({
          title: "Draw up again the reasons of each question nobody has answered", act: modify(DecisionRecord, ["reasons"], REVIEWS),
          reads: [PriceList], mayRead: HEARD, fills: ["id", "reasons"], prompt: prompts.offerReasons, each: toWeighAgain, refuse: wrongReview,
        }),
        "3.3.6.5.N2": task.worker.generate({
          title: "Draft the question whether to keep each offer in force", act: create(DecisionRecord, "id", REVIEWS),
          reads: [PriceList], mayRead: HEARD, fills: ["id", "reasons"], prompt: prompts.offerReasons, each: toReview, refuse: wrongReview,
        }),
        "3.3.6.5.N3": task.worker.generate({
          title: "Bring each request nobody has answered up to date with the faults there are", act: modify(Request, ["about", "basis"], MENDS),
          reads: [PriceList, DecisionRecord], mayRead: HEARD, fills: ["id", "about"], prompt: prompts.offerFaultAgain, each: toMendAgain, refuse: wrongMend,
        }),
        "3.3.6.5.N4": task.worker.generate({
          title: "Ask for what is broken or missing in an offer to be mended", act: create(Request, "id", MENDS),
          reads: [PriceList, DecisionRecord], mayRead: HEARD, fills: ["id", "wants", "about"], prompt: prompts.offerFault, each: toMend, refuse: wrongMend, finish: raisedUnder,
        }),
        // Last, because the door holds it for a person, and what is written after it from the same decisions would be held with it.
        "3.3.6.5.N5": task.worker.generate({
          title: "Put another answer beside one the records now speak against", act: modify(DecisionRecord, ["proposed"], REVIEWS),
          reads: [PriceList], mayRead: HEARD, fills: ["id", "proposed"], prompt: prompts.offerAnswerAgain, each: toQuestionAnswer, refuse: wrongProposal, finish: proposal,
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Handoff],
});
