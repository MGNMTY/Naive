import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { linesOf } from "../../what-the-rules-read.ts";

/** The venture runs more than one line: more than one product card, or a product and a nested venture. */
export const moreThanOneLine = Effect.fn("moreThanOneLine")(function* (ctx: StepContext) {
  const lines = yield* linesOf(ctx.dir);
  if (lines.length > 1) return { holds: true, why: `the venture runs ${lines.length} lines: ${lines.join(", ")}` };
  return { holds: false, why: lines.length ? `the venture runs one line, ${lines[0]}, so there is nothing to compare it with` : "the venture runs no product and holds no nested venture" };
});

/** The rule element 1.2.7.1 runs. */
export const analyzeBusinessUnitStrategiesRule: CodeStep = { element: "1.2.7.1", from: "strategy/1-2-7-formulate-business-unit-strategies", step: "analyze-business-unit-strategies", kind: "test", run: moreThanOneLine };
