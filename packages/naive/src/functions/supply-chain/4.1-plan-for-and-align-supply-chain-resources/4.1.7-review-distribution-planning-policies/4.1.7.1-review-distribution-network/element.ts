import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapacityUtilization, CapacityUtilizationComputation, DispatchAttainment, DispatchAttainmentComputation, DistributionNetworkDecision, Founder, LandedCost, LandedCostComputation, SourcingRelationshipRequest } from "../../../../shared/owed.ts";
import { E4_1_5_11, E4_1_5_12, E4_1_5_8, E4_1_7, E4_1_7_2 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10264, name: "Review distribution network"
// APQC PCF 8.0, element 10264, definition: "Evaluating the system that defines how the products/inventory would reach from the source (i.e., manufacturer) to the destination (i.e., retailer/distributer)."
// Ours, printed from the slots below, name: "Review the decision about which warehouses, routes and carriers to keep using"
// Ours, printed from the slots below, definition: "Review the decision about which warehouses, routes and carriers to keep using, so that the choice about which warehouses, routes and carriers to keep using is made once, by the one who may make it, for reasons that can be read later. The question is stated by the distribution network decision. What could be chosen is stated by the distribution network decision. The options are judged by dispatch attainment, which activity 4.1.5.8 computes, landed cost, which activity 4.1.5.11 computes and capacity utilization, which activity 4.1.5.12 computes. What is known about each option is stated by the procurement plan record and the supplier record. Who may decide is stated by the decision rights record. What follows from it is stated by a sourcing relationship request that activity 4.1.7.2 raises and the policy record. It starts when the review date on the distribution plan arrives, dispatch plan attainment crosses a line, landed cost crosses a line or capacity utilization crosses a line. It reads the procurement plan, dispatch attainment, landed cost and capacity utilization records. It is held to the decision rights record. The founder performs it. It records the distribution network decision."
export const e4_1_7_1: Element = {
  id: "4.1.7.1", level: 4, parent: E4_1_7,
  pcf_id: 10264,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DecisionTemplate, { of: Shipment, words: "which warehouses, routes and carriers to keep using" }, {
    question: proposed({ decision: DistributionNetworkDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: DistributionNetworkDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ computed: DispatchAttainmentComputation, from: E4_1_5_8 }, { computed: LandedCostComputation, from: E4_1_5_11 }, { computed: CapacityUtilizationComputation, from: E4_1_5_12 }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ProcurementPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: SourcingRelationshipRequest, raised_by: E4_1_7_2 }, { record: Policy }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DistributionNetworkDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: DispatchAttainment, place: "inside" },
    { record: LandedCost, place: "inside" },
    { record: CapacityUtilization, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
