// finance 9.9.1 "Develop tax strategy and plan". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// Both choices are a person's. Code works out the places, the tax and the options (./tax-choices.ts), and a model puts
// them into words. Activity 9.9.1.3 is not built.

import { e9_9_1 } from "./element.ts";
import { taxPlan, taxStrategy } from "./tax-choices.ts";
import { chosen } from "../tax-decisions.ts";
import { raise, update } from "../../asks-for-records.ts";
import { entry, settled } from "../../findings.ts";
import { ask, askAgain } from "../../open-questions.ts";
import { activity, process, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";

/** What every prompt here asks of the words, and what to do with words that stand already. */
const plainly = "Write `candidates`, one for each entry of `options` with the same id: a label of a few words, and in `why` one sentence on what speaks for it. Set `proposed_by` to kind agent and id finance-agent. Write `reasons`, two to six of them: each makes one claim, says whether it is for, against or context, and cites in `citations` the `ref` it was read from, taken from `may_cite`. Say everything listed in `must_say` word for word somewhere in these fields. Use words a founder with no training in tax can follow. Never add an option, never say which one to take, and never invent a law, a rate, an amount or a date that the inputs do not hold.";
const again = "`standing` is the question as it is now, and nobody has answered it. The records it rests on have changed. Write it again and keep what is still true.";
const strategy = "The inputs hold every place that taxes this business, the tax duties there, what it sells and where, and how it is owned. The question is how far the business goes to lower its tax. For each option say what it would mean here: what the ownership means for who pays tax on the profit, what the places and products bring, and what an authority could ask about. If `still_open` names something, say that it is not known yet.";
const plan = "The inputs hold the tax strategy a person agreed, the forecast for the year and the steps that would lower the tax. For each option say what it does to the profit that is taxed and to the tax. Give one reason that says how the step fits the strategy, with the answer the person gave, and one that names what has to come true in the forecast for the saving to be real.";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  askStrategy: { id: "askStrategy", text: `${strategy} ${plainly}` },
  askStrategyAgain: { id: "askStrategyAgain", text: `${strategy} ${plainly} ${again}` },
  askPlan: { id: "askPlan", text: `${plan} ${plainly}` },
  askPlanAgain: { id: "askPlanAgain", text: `${plan} ${plainly} ${again}` },
} as const;

export const program = process(e9_9_1, {
  title: "Develop tax strategy and plan",
  // One try, because a draft is already asked for again when it is refused, and what is missing after that is a person's.
  maxTries: 1,
  activities: {
    "9.9.1.1": activity({
      title: "Develop foreign, national, state, and local tax strategy",
      entry: entry(taxStrategy, "the places that tax the business say what ties it there, and the tax duties, the products and the legal form are known"),
      exit: chosen(taxStrategy, "the founder is asked how the business deals with tax this year, and the policy that follows is asked for", settled(taxStrategy, "the policy that follows is asked for")),
      tasks: {
        "9.9.1.1.N1": ask(taxStrategy, "Ask the founder how the business deals with tax this year", prompts.askStrategy),
        "9.9.1.1.N2": askAgain(taxStrategy, "Bring the open question up to date", prompts.askStrategyAgain),
        "9.9.1.1.N3": raise(taxStrategy, "Ask for the tax policy that follows from the answer"),
        "9.9.1.1.N4": update(taxStrategy, "Bring the open request for the policy up to date"),
      },
    }),
    "9.9.1.2": activity({
      title: "Consolidate and optimize total tax plan",
      entry: entry(taxPlan, "a tax strategy is agreed, and a forecast and a rate say what tax to expect"),
      exit: chosen(taxPlan, "the founder is asked which steps to take, where there is one that saves tax"),
      tasks: {
        "9.9.1.2.N1": ask(taxPlan, "Ask which steps to take to lower the tax of the year", prompts.askPlan),
        "9.9.1.2.N2": askAgain(taxPlan, "Bring the open question up to date", prompts.askPlanAgain),
      },
    }),
    "9.9.1.3": activity({
      title: "Maintain tax master data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A schedule and no record trigger, which is a true cycle and no matter of order: this process and Strategy 1.1.4 each read the
  // requests the other writes, so each would start the other (check-programs, B15 AE-1). A tax question can wait some days.
  triggers: [{ kind: "schedule", every: "weekly" }],
  requires: { meetings: [E9_1_1] },
  writes: [],
});
