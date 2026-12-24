import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { connectionsOf, sinceLastRun } from "../../../what-the-rules-read.ts";

/**
 * Whether this process has run before, or a connection was added or removed since the last run. A run that finished
 * settles the first half on its own. With no run before there is no last run to measure the second half against, so
 * it says no only when the business records no connection either, when neither half can be true.
 */
export const ranBeforeOrAnyConnection = Effect.fn("ranBeforeOrAnyConnection")(function* (ctx: StepContext) {
  const since = yield* sinceLastRun(ctx);
  if (since) return { holds: true, why: `This process last finished a run on ${since.slice(0, 10)}, so it has run before.` };
  const connections = yield* connectionsOf(ctx.dir);
  return connections.length
    ? { holds: true, why: `This process has not finished a run before, and the business records ${connections.length} connection${connections.length === 1 ? "" : "s"}, so what it holds is unknown.` }
    : { holds: false, why: "This process has not finished a run before and the business records no connection, so there is no architecture to maintain." };
});

/** The rule element 8.4.2.5 runs. */
export const maintainArchitectureRule: CodeStep = { element: "8.4.2.5", from: "it/8-4-2-define-and-maintain-business-information", step: "maintain-architecture", kind: "test", run: ranBeforeOrAnyConnection };
