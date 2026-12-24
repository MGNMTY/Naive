import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { atLeast, moneyKept, standing } from "./what-the-rules-read.ts";

/** The test of "the business is in Beachhead or later, or the venture has accounts, spend or a budget". */
export const beachheadOrSomethingToSummarize = Effect.fn("beachheadOrSomethingToSummarize")(function* (ctx: StepContext) {
  const { phase, accounts, spend, budgets } = yield* moneyKept(ctx.dir);
  if (atLeast(phase, "beachhead")) return { holds: true, why: `${standing(phase)}, which is beachhead or later` };
  if (accounts || spend || budgets) return { holds: true, why: `${standing(phase)}, and the business records ${accounts} money account${accounts === 1 ? "" : "s"}, ${spend} spend line${spend === 1 ? "" : "s"} and ${budgets} budget${budgets === 1 ? "" : "s"}` };
  return { holds: false, why: `${standing(phase)}, which is before beachhead, and the business records no account, no spend and no budget, so there is nothing to summarize` };
});

/** The rule the intake runs. */
export const summarizeRule: CodeStep = { element: null, from: "finance/intake", step: "summarize", kind: "test", run: beachheadOrSomethingToSummarize };

/** The rule the intake runs. */
export const summarizeCheckCitationsRule: CodeStep = { element: null, from: "finance/intake", step: "summarize-check-citations", kind: "test", run: beachheadOrSomethingToSummarize };
