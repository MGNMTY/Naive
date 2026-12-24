import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { closed } from "./what-the-rules-read.ts";

/** At least one won or lost sale records its reason. */
export const anyClosedWithReason = Effect.fn("anyClosedWithReason")(function* (ctx: StepContext) {
  const n = (yield* closed(ctx)).length;
  return n ? { holds: true, why: `${n} closed sale${n === 1 ? "" : "s"} record${n === 1 ? "s" : ""} a reason` } : { holds: false, why: "no won or lost sale records a reason, so there is nothing to count" };
});

/** The rule the competitor review runs. */
export const winLossTestRule: CodeStep = { element: null, from: "strategy/competitor-review", step: "win-loss", kind: "test", run: anyClosedWithReason };
