import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { E4_4_1_3 } from "../../../handles.ts";
import { named, request } from "../../../raise.ts";
import { approvedDistributionPlans } from "../../approved-distribution-plans.ts";

/** A supplier is wanted for each logistics requirement of an approved distribution plan that nobody has been given. */
export const communicateOutsourcingNeedsRule = (f: Facts): readonly Rec[] =>
  approvedDistributionPlans(f).flatMap((plan) => (plan.value.requirements ?? []).filter((r) => !r.met_by).map((r) => request({
    from: E4_4_1_3, wants: Supplier, subject: { type: ProcurementPlan, id: `${plan.id}-requirement-${r.id}` },
    about: `${r.requirement}, so that: ${r.promise}`,
    basis: [named(ProcurementPlan, plan.id)],
  })));
