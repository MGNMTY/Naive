// marketing-and-sales 3.3.2 "Establish marketing budgets". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_2 } from "./element.ts";
import { create, modify, own } from "../../../../engine/program/acts.ts";
import { activity, ofOwn, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { MarketingPlan } from "../../../../records/types/marketing-plan.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { plansAsking, spendingWrong, toAsk, toProposeAgain, toRedraw, wrongWith } from "./3.3.2.4-determine-projected-roi-for-marketing-investment/spending-question.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  spendingReasons: {
    id: "spendingReasons",
    text: "A marketing plan asks for money, and a person will decide whether to spend it, spend less or put it elsewhere. Write only the reasons of that decision: what speaks for the spending and what speaks against it. Read the plan's objectives and the cash. Give one reason that says what the money is meant to win, citing the plan with the locator objectives. When the state of the cash is fresh, give one reason that says what the business holds and whether it lasts past the day the objectives are due, for or against as it falls, citing money-summary. When it is old, say in one reason of kind context which day the summary is from and that what the business can afford today is not known, and claim nothing more about cash. When it is none, say in one reason of kind context, with no citation, that no money summary is on record and that what the business can afford was not looked at. Name each record by the ref you were given. Every number you write must be one you were shown, as it was shown. Never state what the spending will return: say that it is worked out elsewhere if you must, and give no figure. When reasons_now is there, keep word for word every reason that still holds and change only what no longer does. Write one short, plain sentence for each claim.",
  },
} as const;

/** The questions of 3.3.2.4 in this process, by how their ids begin. */
const SPENDING = { ids: ["marketing-spend-"] as [string] };

export const program = process(e3_3_2, {
  title: "Establish marketing budgets",
  activities: {
    "3.3.2.1": activity({
      title: "Confirm marketing alignment to business strategy",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.2.2": activity({
      title: "Determine costs of marketing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.2.3": activity({
      title: "Create marketing budget",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.2.4": activity({
      title: "Determine projected ROI for marketing investment",
      entry: needs("a marketing plan that is not retired says how much money it asks for", [MarketingPlan], (f) => plansAsking(f).length > 0),
      exit: ofOwn("3.3.2", nothingWrong("each marketing plan that asks for money has one question about that sum, with reasons that rest on the plan and the cash as they are now", [MarketingPlan, DecisionRecord], spendingWrong("3.3.2.4.N1", "3.3.2.4.N2")), own(DecisionRecord, SPENDING.ids)),
      // What is there is brought up to date before anything new is drafted, so a question is never drafted twice in one run.
      tasks: {
        "3.3.2.4.N1": task.worker.generate({
          title: "Bring each question nobody has answered up to date with its plan and the cash", act: modify(DecisionRecord, ["question", "reasons", "outcomes"], SPENDING),
          reads: [MarketingPlan], mayRead: [MoneySummary], fills: ["id", "reasons"], prompt: prompts.spendingReasons, each: toRedraw, refuse: wrongWith,
        }),
        "3.3.2.4.N2": task.worker.generate({
          title: "Draft the question whether to spend what each plan asks for", act: create(DecisionRecord, "id", SPENDING),
          reads: [MarketingPlan], mayRead: [MoneySummary], fills: ["id", "reasons"], prompt: prompts.spendingReasons, each: toAsk, refuse: wrongWith,
        }),
        "3.3.2.4.N3": task.code.compute({
          title: "Put a new answer beside one that was given for another sum", act: modify(DecisionRecord, ["proposed"], SPENDING),
          reads: [MarketingPlan], mayRead: [own(DecisionRecord, SPENDING.ids)], compute: toProposeAgain,
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
});
