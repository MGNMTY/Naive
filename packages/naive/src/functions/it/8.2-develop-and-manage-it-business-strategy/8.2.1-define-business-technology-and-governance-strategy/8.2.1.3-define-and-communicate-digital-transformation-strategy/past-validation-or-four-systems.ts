import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { atPhaseOrLater, liveConnections } from "../../../what-the-rules-read.ts";

/**
 * Whether the business is past Validation, or more than three outside systems hold its records. No more systems can
 * hold its records than it has connections a person has not revoked, so three or fewer of those is certainly three
 * or fewer systems. A phase that cannot be read is unknown, so the step holds.
 */
export const pastValidationOrFourSystems = Effect.fn("pastValidationOrFourSystems")(function* (ctx: StepContext) {
  const past = yield* atPhaseOrLater(ctx.dir, "beachhead");
  if (past === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (past) return { holds: true, why: "The business is past Validation." };
  const live = yield* liveConnections(ctx.dir);
  return live.length > 3
    ? { holds: true, why: `${live.length} connections are not revoked: ${live.map((c) => c.id).toSorted().join(", ")}.` }
    : { holds: false, why: `The business is in Validation or earlier and holds ${live.length} connection${live.length === 1 ? "" : "s"} a person has not revoked, so no more than three outside systems hold its records.` };
});

/** The rule element 8.2.1.3 runs. */
export const defineAndCommunicateDigitalTransformationStrategyRule: CodeStep = { element: "8.2.1.3", from: "it/8-2-1-define-business-technology-and-governance-strategy", step: "define-and-communicate-digital-transformation-strategy", kind: "test", run: pastValidationOrFourSystems };
