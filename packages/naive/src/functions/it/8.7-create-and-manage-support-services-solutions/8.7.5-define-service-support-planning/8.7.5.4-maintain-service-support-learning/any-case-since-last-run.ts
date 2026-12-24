import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { sinceLastRun } from "../../../what-the-rules-read.ts";
import { casesOf } from "../../what-the-rules-read.ts";

/**
 * Whether at least one case has taken longer than its rating allows since the last run. What a rating allows is in
 * no record, so this reads only the half that is: a case the business took in or settled since the last run. With
 * none, no case can have taken too long; with one, how long it was allowed is for the step's engine to say.
 */
export const anyCaseSinceLastRun = Effect.fn("anyCaseSinceLastRun")(function* (ctx: StepContext) {
  const since = yield* sinceLastRun(ctx);
  const all = yield* casesOf(ctx.dir);
  const touched = since ? all.filter((c) => c.opened > since || (c.resolved ?? "") > since) : all;
  if (!touched.length) {
    return { holds: false, why: since ? `No case was opened or resolved since the last finished run on ${since.slice(0, 10)}, so none can have taken too long.` : "The business records no case, so none can have taken too long." };
  }
  return { holds: true, why: `${touched.length} case${touched.length === 1 ? " was" : "s were"} opened or resolved ${since ? `since the last finished run on ${since.slice(0, 10)}` : "and this process has not finished a run before"}; what each one's rating allows is in no record, so read them.` };
});

/** The rule element 8.7.5.4 runs. */
export const supportLearningRule: CodeStep = { element: "8.7.5.4", from: "it/8-7-5-define-service-support-planning", step: "support-learning", kind: "test", run: anyCaseSinceLastRun };
