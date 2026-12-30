import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { E4_4_4_3 } from "../../../handles.ts";
import { held, type Held, named, request } from "../../../raise.ts";
import { approvedDistributionPlans } from "../../approved-distribution-plans.ts";

/** Why a run's vehicle cannot go, or null when it can. `asset` is the business's own record of the vehicle. */
const whyItCannotGo = (vehicle: string | undefined, asset: Held<FixedAsset> | undefined): string | null => {
  if (!vehicle) return "no vehicle";
  if (asset === undefined) return `${vehicle} is not among the assets`;
  return asset.value.status === "in-repair" || asset.value.status === "disposed" ? `${vehicle} is ${asset.value.status}` : null;
};

/** A vehicle is wanted for each run of an approved distribution plan that the business makes itself and has nothing to drive. */
export const manageTransportationFleetRule = (f: Facts): readonly Rec[] => {
  const assets = new Map(held(f, FixedAsset).map((a) => [a.id, a]));
  return approvedDistributionPlans(f).flatMap((plan) => (plan.value.dispatches ?? []).filter((run) => !run.carrier).flatMap((run) => {
    const asset = run.vehicle ? assets.get(run.vehicle) : undefined, why = whyItCannotGo(run.vehicle, asset);
    return why === null ? [] : [request({
      from: E4_4_4_3, wants: FixedAsset, subject: { type: ProcurementPlan, id: `${plan.id}-${run.id}` },
      about: `Run ${run.id} from ${run.from_place}: ${why}`,
      basis: [named(ProcurementPlan, plan.id), ...(asset ? [named(FixedAsset, asset.id)] : [])],
    })];
  }));
};
