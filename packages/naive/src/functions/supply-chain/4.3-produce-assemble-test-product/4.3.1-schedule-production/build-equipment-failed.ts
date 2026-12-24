import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../engine/program/code.ts";
import { buildEquipment } from "../what-the-rules-read.ts";

/** Whether equipment or tooling a build depends on has failed: the register marks it in repair. */
export const buildEquipmentFailed = Effect.fn("buildEquipmentFailed")(function* (ctx: StepContext) {
  const found = (yield* buildEquipment(ctx.dir)).filter((a) => a.status === "in-repair");
  if (!found.length) return { holds: false, why: "no production or lab asset in the register is in repair, so no equipment or tooling a build depends on has failed on record" };
  return { holds: true, why: `the asset register marks ${found.length} item${found.length === 1 ? "" : "s"} in repair: ${found.map((a) => a.id).join(", ")}` };
});

/** The rule element 4.3.1 runs. */
export const requestUnplannedMaintenanceCheckCitationsRule: CodeStep = { element: "4.3.1", from: "supply-chain/4-3-1-schedule-production", step: "request-unplanned-maintenance-check-citations", kind: "test", run: buildEquipmentFailed };
