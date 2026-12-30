import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { E4_1_7_2 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";
import { distributionPlans } from "../../distribution-plans.ts";
import { CHANGE_CARRIER, laneDecision } from "../lane-decision.ts";

/** A supplier is wanted for each lane of an approved distribution plan whose carrier a person decided to change. */
export const establishSourcingRelationshipsRule = (f: Facts): readonly Rec[] => {
  const decided = new Map(held(f, DecisionRecord).filter((d) => d.value.status === "decided" && d.value.answer === CHANGE_CARRIER).map((d) => [d.id, d.value]));
  return distributionPlans(f).flatMap((plan) => (plan.value.lanes ?? []).flatMap((lane) => {
    const id = laneDecision(plan.id, lane.id), decision = decided.get(id);
    if (decision === undefined) return [];
    const day = decision.decided_at ? `, decided ${decision.decided_at.slice(0, 10)}` : "";
    return [request({
      from: E4_1_7_2, wants: Supplier, subject: { type: ProcurementPlan, id: `${plan.id}-lane-${lane.id}` }, about: `A new carrier from ${lane.from_place} to ${lane.to_place}${day}`,
      basis: [named(DecisionRecord, id), named(ProcurementPlan, plan.id)],
    })];
  }));
};
