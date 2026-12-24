import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { atLeast, moneyKept, standing } from "./what-the-rules-read.ts";

/** The test of "the business is in Beachhead or later, or the venture has spend or accounts to plan". */
export const beachheadOrSomethingToPlan = Effect.fn("beachheadOrSomethingToPlan")(function* (ctx: StepContext) {
  const { phase, accounts, spend } = yield* moneyKept(ctx.dir);
  if (atLeast(phase, "beachhead")) return { holds: true, why: `${standing(phase)}, which is beachhead or later` };
  if (accounts || spend) return { holds: true, why: `${standing(phase)}, and the business records ${accounts} money account${accounts === 1 ? "" : "s"} and ${spend} spend line${spend === 1 ? "" : "s"} to plan` };
  return { holds: false, why: `${standing(phase)}, which is before beachhead, and the business records no account and no spend, so there is nothing to budget` };
});

/** The rule the intake runs. */
export const draftBudgetRule: CodeStep = { element: null, from: "finance/intake", step: "draft-budget", kind: "test", run: beachheadOrSomethingToPlan };
