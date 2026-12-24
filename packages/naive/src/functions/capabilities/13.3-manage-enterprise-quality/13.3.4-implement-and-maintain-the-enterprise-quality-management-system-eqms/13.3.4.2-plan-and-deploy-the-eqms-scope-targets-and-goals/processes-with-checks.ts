import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { recordsUnder } from "../../../../../engine/workflow-facts.ts";
import type { Process } from "../../../../../records/types/records.d.ts";

/** More than three active processes carry a step that checks or approves before work goes on. */
export const processesWithChecks = Effect.fn("processesWithChecks")(function* (ctx: StepContext) {
  const checked = (yield* recordsUnder<Process>(ctx.dir, "capabilities/processes"))
    .map(({ record }) => record)
    .filter((p) => p.status === "active" && (p.steps ?? []).some((s) => s.control_point));
  if (checked.length > 3) return { holds: true, why: `${checked.length} active processes carry a check: ${checked.map((p) => p.id).join(", ")}` };
  return { holds: false, why: `${checked.length} active process${checked.length === 1 ? "" : "es"} carry a check, which is not more than three` };
});

/** The rule element 13.3.4.2 runs. */
export const planAndDeployEqmsScopeRule: CodeStep = { element: "13.3.4.2", from: "capabilities/13-3-4-implement-and-maintain-the-enterprise-quality", step: "plan-and-deploy-eqms-scope", kind: "test", run: processesWithChecks };
