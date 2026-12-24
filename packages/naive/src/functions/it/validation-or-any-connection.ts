import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { atPhaseOrLater, connectionsOf } from "./what-the-rules-read.ts";

/**
 * Whether the business is in Validation or later, or already uses an outside system that holds records or acts for
 * it, which is a connection record. A phase that cannot be read is unknown, so the step holds.
 */
export const validationOrAnyConnection = Effect.fn("validationOrAnyConnection")(function* (ctx: StepContext) {
  const validation = yield* atPhaseOrLater(ctx.dir, "validation");
  if (validation === null) return { holds: true, why: "The business names no phase a module knows, so how far it stands is unknown." };
  if (validation) return { holds: true, why: "The business is in Validation or later." };
  const connections = yield* connectionsOf(ctx.dir);
  return connections.length
    ? { holds: true, why: `The business already records ${connections.length} connection${connections.length === 1 ? "" : "s"}: ${connections.map((c) => c.id).toSorted().join(", ")}.` }
    : { holds: false, why: "The business is before Validation and records no connection, so it uses no outside system Naive knows of." };
});

/** The rule the intake runs. */
export const askSystemsRule: CodeStep = { element: null, from: "it/intake", step: "ask-systems", kind: "test", run: validationOrAnyConnection };

/** The rule the intake runs. */
export const askAccessRule: CodeStep = { element: null, from: "it/intake", step: "ask-access", kind: "test", run: validationOrAnyConnection };

/** The rule the intake runs. */
export const tightenRule: CodeStep = { element: null, from: "it/intake", step: "tighten", kind: "test", run: validationOrAnyConnection };
