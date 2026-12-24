import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { connectionsOf } from "../../../what-the-rules-read.ts";
import { casesOf } from "../../what-the-rules-read.ts";

/**
 * Whether a request reports an outage, a loss of data or a system that cannot be reached. A connection the business
 * records as failing is a system that cannot be reached. What a case reports is its own words, which no rule reads,
 * so it says no only when no connection is failing and the business records no case at all.
 */
export const anyFailingSystemOrCase = Effect.fn("anyFailingSystemOrCase")(function* (ctx: StepContext) {
  const failing = (yield* connectionsOf(ctx.dir)).filter((c) => c.status === "failing");
  if (failing.length) return { holds: true, why: `${failing.length} connection${failing.length === 1 ? " is" : "s are"} failing: ${failing.map((c) => c.id).toSorted().join(", ")}.` };
  const cases = yield* casesOf(ctx.dir);
  return cases.length
    ? { holds: true, why: `No connection is failing, and the business records ${cases.length} case${cases.length === 1 ? "" : "s"}; what each one reports is its own words, so read them.` }
    : { holds: false, why: "No connection is failing and the business records no case, so nothing reports an outage, a loss of data or a system that cannot be reached." };
});

/** The rule element 8.7.8.6 runs. */
export const continuityActionRule: CodeStep = { element: "8.7.8.6", from: "it/8-7-8-operate-it-user-support", step: "continuity-action", kind: "test", run: anyFailingSystemOrCase };
