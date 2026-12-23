import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { departmentsOf } from "../../../../../engine/workflow-facts.ts";
import { register } from "../what-the-rules-read.ts";

/** A risk is worth chasing outside the register only when more than one function writes risks and a risk exists at all. */
export const riskOutsideTheRegister = Effect.fn("riskOutsideTheRegister")(function* (ctx: StepContext) {
  const functions = yield* departmentsOf(ctx.dir);
  if (functions.length < 2) return { holds: false, why: `the business runs ${functions.length === 1 ? `one function (${functions[0]})` : "no function"}, so no second function can be keeping risks of its own` };
  const { risks, held } = yield* register(ctx.dir);
  if (!risks.length && !held.length) return { holds: false, why: "no risk is written anywhere the records reach, neither in the register nor in an open decision, so there is nothing to bring into it" };
  return { holds: true, why: `${risks.length} risk record${risks.length === 1 ? "" : "s"} and ${held.length} open decision${held.length === 1 ? "" : "s"} about a risk, across ${functions.length} functions` };
});

/** The rule element 11.1.2.8 runs. */
export const followTheRiskProcessTestRule: CodeStep = { element: "11.1.2.8", from: "risk-and-compliance/11-1-2-oversee-and-coordinate-enterprise-risk-management", step: "follow-the-risk-process", kind: "test", run: riskOutsideTheRegister };
