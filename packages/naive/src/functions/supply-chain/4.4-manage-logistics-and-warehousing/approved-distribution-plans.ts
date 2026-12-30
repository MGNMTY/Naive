import type { Facts } from "../../../engine/program/program.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { held, type Held } from "../raise.ts";

/** The plans for how stock is held and moved that a person approved. */
export const approvedDistributionPlans = (f: Facts): readonly Held<ProcurementPlan>[] =>
  held(f, ProcurementPlan).filter((p) => p.value.kind === "distribution" && p.value.status === "approved");
