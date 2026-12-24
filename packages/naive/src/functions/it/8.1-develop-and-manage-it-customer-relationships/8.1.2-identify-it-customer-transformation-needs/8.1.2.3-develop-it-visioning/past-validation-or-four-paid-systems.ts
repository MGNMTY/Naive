import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { activeSpend, atPhaseOrLater } from "../../../what-the-rules-read.ts";

/**
 * Whether the business is past Validation, or pays for more than three outside systems. It cannot pay for more
 * outside systems than it has vendors on the spend register, so three or fewer vendors is certainly three or fewer
 * systems. A phase that cannot be read is unknown, so the step holds.
 */
export const pastValidationOrFourPaidSystems = Effect.fn("pastValidationOrFourPaidSystems")(function* (ctx: StepContext) {
  const past = yield* atPhaseOrLater(ctx.dir, "beachhead");
  if (past === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (past) return { holds: true, why: "The business is past Validation." };
  const vendors = [...new Set((yield* activeSpend(ctx.dir)).map((s) => s.vendor))].toSorted();
  return vendors.length > 3
    ? { holds: true, why: `The business pays ${vendors.length} vendors: ${vendors.join(", ")}.` }
    : { holds: false, why: `The business is in Validation or earlier and pays ${vendors.length} vendor${vendors.length === 1 ? "" : "s"}, so it pays for no more than three outside systems.` };
});

/** The rule element 8.1.2.3 runs. */
export const developItVisioningRule: CodeStep = { element: "8.1.2.3", from: "it/8-1-2-identify-it-customer-transformation-needs", step: "develop-it-visioning", kind: "test", run: pastValidationOrFourPaidSystems };
