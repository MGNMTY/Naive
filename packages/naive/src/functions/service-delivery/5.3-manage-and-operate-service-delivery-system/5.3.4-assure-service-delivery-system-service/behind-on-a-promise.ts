import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { engagements, open, running, today } from "../../what-the-rules-read.ts";

/** The venture is behind on a written promise: a deliverable of an engagement it is still working is past its due date. */
export const behindOnAPromise = Effect.fn("behindOnAPromise")(function* (ctx: StepContext) {
  const day = yield* today(ctx.dir);
  const late = (yield* engagements(ctx.dir)).filter(running)
    .flatMap((e) => e.deliverables.filter((d) => open(d) && d.due != null && d.due < day).map((d) => `${e.id}/${d.id} was due ${d.due} and is ${d.status}`));
  if (!late.length) return { holds: false, why: `no deliverable of an engagement the venture is still working is past its due date on ${day}, so nothing promised in writing is behind` };
  return { holds: true, why: `${late.length} deliverable${late.length === 1 ? " is" : "s are"} past the date the engagement record promised: ${late.join("; ")}` };
});

/** The rule element 5.3.4 runs. */
export const tellTheClientRule: CodeStep = { element: "5.3.4", from: "service-delivery/5-3-4-assure-service-delivery-system-service", step: "tell-the-client", kind: "test", run: behindOnAPromise };
