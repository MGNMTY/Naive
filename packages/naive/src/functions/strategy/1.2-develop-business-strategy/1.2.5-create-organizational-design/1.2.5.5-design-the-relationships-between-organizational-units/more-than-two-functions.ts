import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { departmentsOf } from "../../../../../engine/workflow-facts.ts";

/** The venture runs more than two functions, so there are relationships between units to design. */
export const moreThanTwoFunctions = Effect.fn("moreThanTwoFunctions")(function* (ctx: StepContext) {
  const departments = yield* departmentsOf(ctx.dir);
  if (departments.length > 2) return { holds: true, why: `the venture runs ${departments.length} functions: ${departments.join(", ")}` };
  return { holds: false, why: `the venture runs ${departments.length} function${departments.length === 1 ? "" : "s"}, so fewer than three have anyone working in them` };
});

/** The rule element 1.2.5.5 runs. */
export const designTheRelationshipsBetweenOrganizationalUnitsRule: CodeStep = { element: "1.2.5.5", from: "strategy/1-2-5-create-organizational-design", step: "design-the-relationships-between-organizational-units", kind: "test", run: moreThanTwoFunctions };
