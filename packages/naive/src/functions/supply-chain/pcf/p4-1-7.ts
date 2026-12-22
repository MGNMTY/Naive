// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1, E4_1_7, E4_4_1, E4_4_3, E4_4_4 } from "./handles.ts";
import { E10_1_4, E10_4_8 } from "../../assets/pcf/handles.ts";
import { E13_1_4 } from "../../capabilities/pcf/handles.ts";
import { E8_7_3 } from "../../it/pcf/handles.ts";
import { E3_2_5, E3_5_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { DistributionNetworkDecision } from "../../metamodel/owed-decisions.ts";
import { CapacityUtilization, DispatchAttainment, LandedCost } from "../../metamodel/owed-records.ts";
import { SourcingRelationshipRequest } from "../../metamodel/owed-requests.ts";
import { Founder, SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { CapacityUtilizationCrossedLine, DispatchAttainmentCrossedLine, DistributionPlanReviewDue, LandedCostCrossedLine } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10227, name: "Review distribution planning policies"
// APQC PCF 8.0, element 10227, definition: "Revisiting and refurbishing the policies for planning the distribution process. Asses the distribution strategies, including how the products are to be made available and sent to different distributors. Set guidelines regarding relationships between the sources and the distribution centers."
export const e4_1_7: Element = {
  id: "4.1.7", level: 3, parent: E4_1,
  pcf_id: 10227,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_4_3,"kind":"control"},{"to":E4_4_4,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E3_2_5,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_5,"kind":"control"},{"to":E4_4_1,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10264, name: "Review distribution network"
// APQC PCF 8.0, element 10264, definition: "Evaluating the system that defines how the products/inventory would reach from the source (i.e., manufacturer) to the destination (i.e., retailer/distributer)."
export const e4_1_7_1: Element = {
  id: "4.1.7.1", level: 4, parent: E4_1_7,
  pcf_id: 10264,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10265, name: "Establish sourcing relationships"
// APQC PCF 8.0, element 10265, definition: "Establishing relationships with transportation/distribution sources in order to ensure an effective distribution network and strategy. Screen and evaluate various sources available to pick out the best among them."
export const e4_1_7_2: Element = {
  id: "4.1.7.2", level: 4, parent: E4_1_7,
  pcf_id: 10265,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SourcingRelationshipRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DistributionNetworkDecision, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure an effective distribution network", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10266, name: "Establish dynamic deployment policies"
// APQC PCF 8.0, element 10266, definition: "Creating strategic guidelines on the availability of the products at all the distribution centers. Create a dynamic network to ensure availability at all times, even in cases of defaults."
export const e4_1_7_3: Element = {
  id: "4.1.7.3", level: 4, parent: E4_1_7,
  pcf_id: 10266,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DistributionNetworkDecision, place: "inside" },
    { record: DispatchAttainment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_1_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure availability at all times", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
