import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import { atOrAfter, phaseOf, recordsUnder } from "../../engine/workflow-facts.ts";
import type { Risk } from "../../records/types/records.d.ts";

/** The business is at Beachhead or later, or a risk has been written down at all. */
export const risksWorthDrafting = Effect.fn("risksWorthDrafting")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atOrAfter(phase, "beachhead")) return { holds: true, why: `the business is in ${phase}, which is Beachhead or later` };
  const risks = yield* recordsUnder<Risk>(ctx.dir, "legal/risks");
  if (risks.length) return { holds: true, why: `${risks.length} risk${risks.length === 1 ? " is" : "s are"} already written, so the register has something to draft from` };
  return { holds: false, why: `the business is in ${phase ?? "no recorded phase"}, before Beachhead, and no risk is written down, so the founder has named none` };
});

/** The rule the intake runs. */
export const draftRisksRule: CodeStep = { element: null, from: "risk-and-compliance/intake", step: "draft-risks", kind: "test", run: risksWorthDrafting };
