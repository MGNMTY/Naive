import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { atOrAfter, phaseOf } from "../../engine/workflow-facts.ts";
import { holdersBesidesFounders } from "./what-the-rules-read.ts";

/** The venture owes somebody an update: it is at Scale or later, or somebody besides its founders holds it. */
export const owesAnUpdate = Effect.fn("owesAnUpdate")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atOrAfter(phase, "scale")) return { holds: true, why: `the business is in ${phase}, which is Scale or later` };
  const held = yield* holdersBesidesFounders(ctx.dir);
  if (held.length) return { holds: true, why: `${held.length} hold${held.length === 1 ? "s" : ""} the venture besides its founders: ${held.join("; ")}` };
  return { holds: false, why: `the business is in ${phase ?? "no phase"}, before Scale, and nobody holds equity, a SAFE or a note besides its founders` };
});

/** The rule the intake runs. */
export const draftFirstUpdateRule: CodeStep = { element: null, from: "external-relationships/intake", step: "draft-first-update", kind: "test", run: owesAnUpdate };
