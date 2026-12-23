// 6.3.2.10 "Reconcile warranty transaction disposition".
// Whether the business records its spending is the spend register itself.

import { Effect } from "effect";
import type { SpendRegister } from "../../../../../records/types/records.d.ts";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../../engine/workflow-facts.ts";

/** Whether the business records its spending, which is whether the spend register holds a line. */
export const recordsItsSpending = {
  element: "6.3.2.10",
  from: "customer-service/6-3-2-process-warranty-claims",
  step: "reconcile-disposition",
  kind: "test",
  run: Effect.fn("recordsItsSpending")(function* (ctx: StepContext) {
    const spend = yield* recordsUnder<SpendRegister>(ctx.dir, "finance/spend");
    return spend.length
      ? { holds: true, why: `the spend register holds ${spend.length} line${spend.length === 1 ? "" : "s"}, so the venture records its spending` }
      : { holds: false, why: "the spend register holds no line, so the venture does not record its spending and there is nothing to reconcile against" };
  }),
} satisfies CodeStep;
