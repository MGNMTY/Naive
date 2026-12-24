import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { departmentsOf } from "../../../../../engine/workflow-facts.ts";

/** The venture runs three or more functions, each of which keeps records of its own. */
export const threeOrMoreFunctions = Effect.fn("threeOrMoreFunctions")(function* (ctx: StepContext) {
  const departments = yield* departmentsOf(ctx.dir);
  if (departments.length >= 3) return { holds: true, why: `the venture runs ${departments.length} functions: ${departments.join(", ")}` };
  return { holds: false, why: `the venture runs ${departments.length} function${departments.length === 1 ? "" : "s"}, fewer than three` };
});

/** The rule element 13.5.1.2 runs. */
export const defineCoreAndUnitRolesRule: CodeStep = { element: "13.5.1.2", from: "capabilities/13-5-1-develop-km-strategy", step: "define-core-and-unit-roles", kind: "test", run: threeOrMoreFunctions };
