import { Effect } from "effect";
import type { StepContext } from "../../../engine/program/code.ts";
import { buildEquipment } from "./what-the-rules-read.ts";

/** Whether the venture holds equipment, tooling or test gear a build depends on. */
export const holdsBuildEquipment = Effect.fn("holdsBuildEquipment")(function* (ctx: StepContext) {
  const found = yield* buildEquipment(ctx.dir);
  if (!found.length) return { holds: false, why: "the asset register holds no production or lab equipment in use, so no build depends on equipment, tooling or test gear on record" };
  return { holds: true, why: `the asset register holds ${found.length} item${found.length === 1 ? "" : "s"} of production or lab equipment: ${found.map((a) => `${a.id} (${a.ownership}, ${a.status})`).join(", ")}` };
});
