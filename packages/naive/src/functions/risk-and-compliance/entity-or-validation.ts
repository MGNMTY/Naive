import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { atOrAfter, phaseOf, readRecord } from "../../engine/workflow-facts.ts";
import type { Venture } from "../../records/types/records.d.ts";

/** The business is at Validation or later, or it records a legal form of its own. */
export const entityOrValidation = Effect.fn("entityOrValidation")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atOrAfter(phase, "validation")) return { holds: true, why: `the business is in ${phase}, which is Validation or later` };
  const form = (yield* readRecord<Venture>(ctx.dir, "venture.json"))?.form?.legal_form ?? null;
  if (form && form !== "none") return { holds: true, why: `the business records its legal form as ${form}` };
  return { holds: false, why: `the business is in ${phase ?? "no recorded phase"}, before Validation, and records no legal form, so no filing duty follows from an entity yet` };
});

/** The rule the intake runs. */
export const askEntityRule: CodeStep = { element: null, from: "risk-and-compliance/intake", step: "ask-entity", kind: "test", run: entityOrValidation };
