import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { recordsUnder } from "../../engine/workflow-facts.ts";
import type { Bet } from "../../records/types/records.d.ts";

/** A bet carries both a prior and a resolution, so a Brier score can be worked out. */
export const scorableBets = Effect.fn("scorableBets")(function* (ctx: StepContext) {
  const bets = (yield* recordsUnder<Bet>(ctx.dir, "strategy/bets")).map(({ record }) => record);
  const scorable = bets.filter((b) => (b.confidence?.length ?? 0) > 0 && b.resolution);
  if (scorable.length) return { holds: true, why: `${scorable.length} of ${bets.length} bets carry both a prior and a resolution: ${scorable.map((b) => `${b.id} (${b.resolution?.outcome})`).join(", ")}` };
  return { holds: false, why: `none of the ${bets.length} bets carries both a prior and a resolution, so there is nothing to score` };
});

/** The rule the bet review runs. */
export const scoreTheOddsRule: CodeStep = { element: null, from: "strategy/bet-review", step: "score-the-odds", kind: "test", run: scorableBets };
