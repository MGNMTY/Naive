import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { ValidationInterview } from "../../../../../records/types/records.d.ts";
import { closed, customers, opportunities, recordsIn } from "../../../what-the-rules-read.ts";

/** The business's interviews. */
export const interviews = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<ValidationInterview>(dir, "validation/interviews")).map((i) => i.record);
});

/** The records a segment can be grouped from: interviews, customers and closed opportunities, five in all. */
export const enoughToGroup = Effect.fn("enoughToGroup")(function* (ctx: StepContext) {
  const said = (yield* interviews(ctx.dir)).length;
  const paying = (yield* customers(ctx.dir)).length;
  const sold = (yield* opportunities(ctx.dir)).filter(closed).length;
  const all = said + paying + sold;
  const counted = `${said} interview${said === 1 ? "" : "s"}, ${paying} customer${paying === 1 ? "" : "s"} and ${sold} closed opportunit${sold === 1 ? "y" : "ies"}`;
  if (all < 5) return { holds: false, why: `${all} record${all === 1 ? "" : "s"} to group, fewer than the five this step asks for: ${counted}` };
  return { holds: true, why: `${all} records to group, five or more: ${counted}` };
});

/** The rule element 3.1.1.2 runs. */
export const identifyMarketSegmentsRule: CodeStep = { element: "3.1.1.2", from: "marketing-and-sales/3-1-1-perform-customer-and-market-intelligence-analysis", step: "identify-market-segments", kind: "test", run: enoughToGroup };
