import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { inUse } from "../what-the-rules-read.ts";

/** An asset in use has a useful life set, so there is something to depreciate. */
export const assetInUseWithUsefulLife = Effect.fn("assetInUseWithUsefulLife")(function* (ctx: StepContext) {
  const lived = (yield* inUse(ctx.dir)).filter((a) => typeof a.useful_life_months === "number" && a.useful_life_months > 0);
  if (!lived.length) return { holds: false, why: "no asset in the register is in use with a useful life set, so there is nothing to depreciate" };
  return { holds: true, why: `${lived.length} asset${lived.length === 1 ? " is" : "s are"} in use with a useful life set: ${lived.map((a) => `${a.id} (${a.useful_life_months} months)`).join(", ")}` };
});

/** The rule element 9.3.3.6 runs. */
export const depreciationRule: CodeStep = { element: "9.3.3.6", from: "finance/9-3-3-perform-fixed-asset-accounting", step: "depreciation", kind: "test", run: assetInUseWithUsefulLife };
