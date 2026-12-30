import type { Facts } from "../../../engine/program/program.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { held, type Held } from "../raise.ts";

/** The distribution plans a person approved. */
export const distributionPlans = (f: Facts): readonly Held<ProcurementPlan>[] =>
  held(f, ProcurementPlan).filter((p) => p.value.kind === "distribution" && p.value.status === "approved");
