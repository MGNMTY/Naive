import { Effect } from "effect";
import { readRuns } from "../../../../../engine/due.ts";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { engagements } from "../../../what-the-rules-read.ts";

/** When this workflow last finished a run, or null. The run being verified is left out, as it has not finished. */
export const lastFinished = Effect.fnUntraced(function* (ctx: StepContext) {
  const runs = (yield* readRuns(ctx.dir)).filter((r) => r.workflow === ctx.workflow && r.outcome === "done" && r.run !== ctx.run);
  return runs.length ? runs.map((r) => r.at).toSorted().at(-1) ?? null : null;
});

/** Two or more engagements have closed since this workflow last finished, which is when the procedures were last reviewed. */
export const twoEngagementsClosed = Effect.fn("twoEngagementsClosed")(function* (ctx: StepContext) {
  const since = (yield* lastFinished(ctx))?.slice(0, 10) ?? null;
  const closed = (yield* engagements(ctx.dir)).filter((e) => {
    // end is the planned end; a job closed before closed_on existed has only that.
    const day = e.closed_on ?? e.end;
    return e.status === "closed" && (since === null || (day != null && day > since));
  });
  const when = since ? `since this workflow last finished on ${since}` : "and this workflow has never finished, so every closed engagement counts";
  if (closed.length < 2) return { holds: false, why: `${closed.length} engagement${closed.length === 1 ? " has" : "s have"} closed ${when}, and the procedures are replayed against two` };
  return { holds: true, why: `${closed.length} engagements have closed ${when}: ${closed.map((e) => e.id).join(", ")}` };
});

/** The rule element 5.1.2.6 runs. */
export const reviewProceduresRule: CodeStep = { element: "5.1.2.6", from: "service-delivery/5-1-2-develop-service-delivery-strategies", step: "review-procedures", kind: "test", run: twoEngagementsClosed };
