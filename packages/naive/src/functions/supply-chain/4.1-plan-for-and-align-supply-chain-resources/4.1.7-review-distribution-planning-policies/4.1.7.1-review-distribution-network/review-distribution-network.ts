import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { held, question } from "../../../raise.ts";
import { distributionPlans } from "../../distribution-plans.ts";
import { LANE_ANSWERS, laneDecision } from "../lane-decision.ts";

/** A person is asked what to do about each lane of an approved distribution plan on which a delivery went wrong. */
export const reviewDistributionNetworkRule = (f: Facts): readonly Rec[] => distributionPlans(f).flatMap((plan) => (plan.value.lanes ?? []).flatMap((lane) => {
  const ended = held(f, Shipment).filter(({ value: s }) => s.outcome && s.planned_in?.plan === plan.id && s.from_place === lane.from_place && s.to_place === lane.to_place);
  const wrong = ended.filter((s) => s.value.outcome !== "delivered");
  return wrong.length > 0 ? [question(laneDecision(plan.id, lane.id), `What about ${lane.from_place} to ${lane.to_place}?`, LANE_ANSWERS, `${wrong.length} of ${ended.length} went wrong`)] : [];
}));
