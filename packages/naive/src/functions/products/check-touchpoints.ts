import { Effect } from "effect";
import { readRuns } from "../../engine/due.ts";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import type { ValidationFeedback, ValidationInterview } from "../../records/types/records.d.ts";
import { recordsIn } from "./what-the-rules-read.ts";

/** When this workflow last finished a run, or null. */
const lastFinished = Effect.fnUntraced(function* (ctx: StepContext) {
  const runs = (yield* readRuns(ctx.dir)).filter((r) => r.workflow === ctx.workflow && r.outcome === "done" && r.run !== ctx.run);
  return runs.length ? (runs.map((r) => r.at).toSorted().at(-1) ?? null) : null;
});

/**
 * The week's touchpoints: the interviews and the checkpoint feedback recorded since this review last finished.
 * The window is the last finished run, because that is what makes a week of a weekly review; with no earlier run
 * every touchpoint the business has recorded counts, and the sentence says so. A call nobody wrote down is not
 * counted, because no record type holds one.
 */
export const checkTouchpoints = Effect.fn("checkTouchpoints")(function* (ctx: StepContext) {
  const since = yield* lastFinished(ctx);
  const after = (at: unknown): boolean => typeof at === "string" && (since === null || at >= since.slice(0, at.length));
  const interviews = (yield* recordsIn<ValidationInterview>(ctx.dir, "validation/interviews")).map((r) => r.record).filter((r) => after(r.at));
  const feedback = (yield* recordsIn<ValidationFeedback>(ctx.dir, "validation/feedback")).map((r) => r.record).filter((r) => after(r.at));
  const window = since === null ? "since the business began, because this review has not finished a run before" : `since this review last finished on ${since.slice(0, 10)}`;
  const counted = `${interviews.length} interview${interviews.length === 1 ? "" : "s"} and ${feedback.length} checkpoint session${feedback.length === 1 ? "" : "s"} ${window}`;
  if (!interviews.length && !feedback.length) return { ok: true, why: `flagged: ${counted}, so nobody outside the venture was heard from this week; no record type holds a call, so a call that happened is not counted here` };
  const named = [...interviews.map((r) => `${r.id} (${r.at})`), ...feedback.map((r) => `${r.id} (${r.at.slice(0, 10)})`)].join(", ");
  return { ok: true, why: `${counted}: ${named}; no record type holds a call, so a call that happened is not counted here` };
});

/** The rule the weekly product review runs. */
export const checkTouchpointsRule: CodeStep = { element: null, from: "products/weekly-product-review", step: "check-touchpoints", kind: "body", run: checkTouchpoints };
