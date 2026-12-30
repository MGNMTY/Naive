import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { E4_4_1_6 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";
import { approvedDistributionPlans } from "../../approved-distribution-plans.ts";

/** The three measures logistics is judged by, each with how it is worked out. */
const MEASURES = [
  { id: "delivered-on-time", means: "Delivered on time: the share of deliveries that arrived by the day promised" },
  { id: "delivered-in-full", means: "Delivered in full: the share of deliveries that arrived with nothing short, damaged or refused" },
  { id: "transport-cost-per-unit", means: "Transport cost per unit: the cost of carriage over the units delivered" },
] as const;

/** Once a distribution plan is approved, each of the three measures the business does not have, or has retired, is wanted. */
export const defineKeyPerformanceMeasuresRule = (f: Facts): readonly Rec[] => {
  const [plan] = approvedDistributionPlans(f);
  if (plan === undefined) return [];
  const inUse = new Set(held(f, Metric).filter((m) => m.value.status !== "retired").map((m) => m.id));
  return MEASURES.filter((m) => !inUse.has(m.id)).map((m) => request({
    from: E4_4_1_6, wants: Metric, subject: { type: Metric, id: m.id }, about: m.means, basis: [named(ProcurementPlan, plan.id)],
  }));
};
