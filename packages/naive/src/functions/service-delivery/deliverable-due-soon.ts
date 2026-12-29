import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { addDays } from "../../platform/clock.ts";
import { PHASE_UNKNOWN, engagements, open, phaseOf, reached, running, today } from "./what-the-rules-read.ts";

/** The business is in Beachhead or later, or an engagement it is still working has a deliverable due inside two weeks. */
export const deliverableDueSoon = Effect.fn("deliverableDueSoon")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const at = phase ?? PHASE_UNKNOWN;
  if (phase && reached(phase, "beachhead")) return { holds: true, why: `the business is in ${at}, Beachhead or later` };
  // Two weeks from today, and every date already past, which needs the handoff more than a date still ahead does.
  const by = addDays(yield* today(ctx.dir), 14);
  const due = (yield* engagements(ctx.dir)).filter(running).flatMap((e) => e.deliverables.filter((d) => open(d) && d.due != null && d.due <= by).map((d) => `${e.id}/${d.id} due ${d.due}`));
  if (!due.length) return { holds: false, why: `the business is in ${at} and no deliverable of an engagement it is still working is due on or before ${by}` };
  return { holds: true, why: `the business is in ${at} and ${due.length} deliverable${due.length === 1 ? " is" : "s are"} due on or before ${by}: ${due.join(", ")}` };
});

/** The rule the intake runs. */
export const openHandoffsRule: CodeStep = { element: null, from: "service-delivery/intake", step: "open-handoffs", kind: "test", run: deliverableDueSoon };
