import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { departmentsOf } from "../../../../../engine/workflow-facts.ts";
import { register } from "../what-the-rules-read.ts";

/** A risk the venture is still carrying: one the register has not closed. */
const LIVE = new Set(["open", "treating"]);

/** Coordination is work only when the business runs more than one function and a risk of the register is live. */
export const riskToCoordinate = Effect.fn("riskToCoordinate")(function* (ctx: StepContext) {
  const functions = yield* departmentsOf(ctx.dir);
  if (functions.length < 2) return { holds: false, why: `the business runs ${functions.length === 1 ? `one function (${functions[0]})` : "no function"}, so there is no second function to coordinate with` };
  const live = (yield* register(ctx.dir)).risks.filter((r) => LIVE.has(r.status));
  if (!live.length) return { holds: false, why: `the register holds no live risk across the ${functions.length} functions the business runs, so there is nothing to fold in` };
  return { holds: true, why: `${live.length} live risk${live.length === 1 ? "" : "s"} across ${functions.length} functions: ${live.map((r) => r.id).join(", ")}` };
});

/** The rule element 11.1.2.7 runs. */
export const coordinateFunctionRiskRule: CodeStep = { element: "11.1.2.7", from: "risk-and-compliance/11-1-2-oversee-and-coordinate-enterprise-risk-management", step: "coordinate-function-risk", kind: "test", run: riskToCoordinate };
