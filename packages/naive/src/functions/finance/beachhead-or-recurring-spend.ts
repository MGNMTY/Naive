import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../engine/program/code.ts";
import type { SpendRegister } from "../../records/types/records.d.ts";
import { atLeast, phaseOf, recordsIn, standing } from "./what-the-rules-read.ts";

/** The test of "the business is in Beachhead or later, or the venture already pays for a subscription or recurring cost". */
export const beachheadOrRecurringSpend = Effect.fn("beachheadOrRecurringSpend")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  if (atLeast(phase, "beachhead")) return { holds: true, why: `${standing(phase)}, which is beachhead or later` };
  const recurring = (yield* recordsIn<SpendRegister>(ctx.dir, "finance/spend"))
    .map((r) => r.record)
    .filter((r) => r.cadence !== "one-time" && r.status !== "cancelled");
  if (recurring.length) return { holds: true, why: `${standing(phase)}, and the spend register holds ${recurring.length} recurring cost${recurring.length === 1 ? "" : "s"}: ${recurring.map((r) => `${r.id} (${r.cadence})`).join(", ")}` };
  return { holds: false, why: `${standing(phase)}, which is before beachhead, and the spend register holds no recurring cost` };
});

/** The rule the intake runs. */
export const askSpendRule: CodeStep = { element: null, from: "finance/intake", step: "ask-spend", kind: "test", run: beachheadOrRecurringSpend };
