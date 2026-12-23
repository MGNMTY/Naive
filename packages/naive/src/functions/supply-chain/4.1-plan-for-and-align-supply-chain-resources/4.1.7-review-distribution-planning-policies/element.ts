import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_1_4, E10_4_8 } from "../../../assets/handles.ts";
import { E13_1_4 } from "../../../capabilities/handles.ts";
import { E8_7_3 } from "../../../it/handles.ts";
import { E3_2_5, E3_5_5 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_3_3 } from "../../../products/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { CapacityUtilization, CapacityUtilizationComputation, DispatchAttainment, DispatchAttainmentComputation, DistributionNetworkDecision, FunctionSwitchControl, LandedCost, LandedCostComputation, SourcingRelationshipRequest, SupplyChainAgent } from "../../../shared/owed.ts";
import { E1_3_5 } from "../../../strategy/handles.ts";
import { E4_1, E4_1_5_11, E4_1_5_12, E4_1_5_8, E4_4_1, E4_4_3, E4_4_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const DistributionPlanReviewDue = owed("distribution-plan-review-due", "trigger", "a schedule with no module yet", "the review date on the distribution plan arrives");
const DispatchAttainmentCrossedLine = owed("dispatch-attainment-crossed-line", "trigger", "an event with no module yet", "dispatch plan attainment crosses a line");
const LandedCostCrossedLine = owed("landed-cost-crossed-line", "trigger", "an event with no module yet", "landed cost crosses a line");
const CapacityUtilizationCrossedLine = owed("capacity-utilization-crossed-line", "trigger", "an event with no module yet", "capacity utilization crosses a line");

// APQC PCF 8.0, element 10227, name: "Review distribution planning policies"
// APQC PCF 8.0, element 10227, definition: "Revisiting and refurbishing the policies for planning the distribution process. Asses the distribution strategies, including how the products are to be made available and sent to different distributors. Set guidelines regarding relationships between the sources and the distribution centers."
// Ours, printed from the slots below, name: "Review the policy on where products are stored and how they reach customers"
// Ours, printed from the slots below, definition: "Review the policy on where products are stored and how they reach customers, so that every case of where products are stored and how they reach customers is decided the same way, without asking each time. The rules are stated by the policy record and the distribution network decision. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the procurement plan record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from dispatch attainment, which activity 4.1.5.8 computes, landed cost, which activity 4.1.5.11 computes and capacity utilization, which activity 4.1.5.12 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the procurement plan record and the policy record. It starts when the review date on the distribution plan arrives, dispatch plan attainment crosses a line, landed cost crosses a line or capacity utilization crosses a line. It reads the procurement plan, dispatch attainment, landed cost, capacity utilization and supplier records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the policy record. It records the distribution network decision. It raises a sourcing relationship request."
export const e4_1_7: Element = {
  id: "4.1.7", level: 3, parent: E4_1,
  pcf_id: 10227,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: ProcurementPlan, words: "where products are stored and how they reach customers" }, {
    rules: proposed([{ record: Policy }, { decision: DistributionNetworkDecision }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Policy }, { record: ProcurementPlan }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, { computed: LandedCostComputation, from: E4_1_5_11 }, { computed: CapacityUtilizationComputation, from: E4_1_5_12 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DistributionNetworkDecision, type: "stored", place: "inside" },
    { record: SourcingRelationshipRequest, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: DispatchAttainment, place: "inside" },
    { record: LandedCost, place: "inside" },
    { record: CapacityUtilization, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: DistributionPlanReviewDue },
    { kind: "event", ref: DispatchAttainmentCrossedLine },
    { kind: "event", ref: LandedCostCrossedLine },
    { kind: "event", ref: CapacityUtilizationCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_4_3,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E3_2_5,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_5,"kind":"control"},{"to":E4_4_1,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
