import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { linesOf } from "../../what-the-rules-read.ts";

/** The venture runs more than one product or nested venture, so shared services have something to share. */
export const runsSeveralLines = Effect.fn("runsSeveralLines")(function* (ctx: StepContext) {
  const lines = yield* linesOf(ctx.dir);
  if (lines.length > 1) return { holds: true, why: `the venture runs ${lines.length} lines: ${lines.join(", ")}` };
  return { holds: false, why: `the venture runs ${lines.length} line${lines.length === 1 ? "" : "s"}, so nothing is shared between lines yet` };
});

/** The rule element 1.2.3.6 runs. */
export const developSharedServicesStrategyRule: CodeStep = { element: "1.2.3.6", from: "strategy/1-2-3-set-develop-long-term-enterprise-strategy", step: "develop-shared-services-strategy", kind: "test", run: runsSeveralLines };
