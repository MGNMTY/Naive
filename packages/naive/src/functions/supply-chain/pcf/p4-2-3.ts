// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_2, E4_2_3 } from "./handles.ts";
import { E12_4_9 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FunctionSwitchControl, SourcingPolicyAndItsControlsControl } from "../../metamodel/owed-controls.ts";
import { QualityStandard, SupplierContract, SupplierPerformance } from "../../metamodel/owed-records.ts";
import { OpenObligationsRequest } from "../../metamodel/owed-requests.ts";
import { Founder, SupplyChainAgent } from "../../metamodel/owed-roles.ts";
import { DistributionPolicyReviewRelationshipRequested, LogisticsGovernanceRelationshipRequested, PlanNeedWithoutApprovedSupplier, RequestNeedWithoutApprovedSupplier, SupplierContractNoticeDue } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10278, name: "Select suppliers and develop/maintain contracts"
// APQC PCF 8.0, element 10278, definition: "Evaluating supplier options to select the most effective and efficient suppliers. Validate selected suppliers. Establish and manage supplier contracts. Suggested KPI"
export const e4_2_3: Element = {
  id: "4.2.3", level: 3, parent: E4_2,
  pcf_id: 10278,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Supplier, type: "stored", place: "inside" },
    { record: SupplierContract, type: "stored", place: "inside" },
    { record: OpenObligationsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Budget, place: "inside" },
    { record: SupplierPerformance, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: SourcingPolicyAndItsControlsControl, source: E4 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PlanNeedWithoutApprovedSupplier },
    { kind: "request", ref: RequestNeedWithoutApprovedSupplier },
    { kind: "schedule", ref: SupplierContractNoticeDue },
    { kind: "request", ref: DistributionPolicyReviewRelationshipRequested },
    { kind: "request", ref: LogisticsGovernanceRelationshipRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to select the most effective and efficient suppliers", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: proposed([{"to":E12_4_9,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10288, name: "Select suppliers"
// APQC PCF 8.0, element 10288, definition: "Evaluating the pros and cons of various suppliers. Choose the most appropriate and cost-effective suppliers on the basis of their material quality, delivery schedules, and costs."
export const e4_2_3_1: Element = {
  id: "4.2.3.1", level: 4, parent: E4_2_3,
  pcf_id: 10288,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: SupplierPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SourcingPolicyAndItsControlsControl, source: E4_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10289, name: "Certify and validate suppliers"
// APQC PCF 8.0, element 10289, definition: "Validating the supply sources, and provide certification as an official supplier."
export const e4_2_3_2: Element = {
  id: "4.2.3.2", level: 4, parent: E4_2_3,
  pcf_id: 10289,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("certify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_3 },
    { ref: DecisionRights, source: E4_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10290, name: "Negotiate and establish contracts"
// APQC PCF 8.0, element 10290, definition: "Legally binding suppliers with the company. Negotiate contracts individually with all the suppliers that include the promised material delivery, the delivery dates and duration, etc."
export const e4_2_3_3: Element = {
  id: "4.2.3.3", level: 4, parent: E4_2_3,
  pcf_id: 10290,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SupplierContract, type: "stored", place: "inside" },
    { record: OpenObligationsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SourcingPolicyAndItsControlsControl, source: E4_2_3 },
    { ref: DecisionRights, source: E4_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10291, name: "Manage contracts"
// APQC PCF 8.0, element 10291, definition: "Keeping contracts up-to-date with routine evaluation. Maintain order and discipline with the contracts in order to avoid any loss of information and mishaps."
export const e4_2_3_4: Element = {
  id: "4.2.3.4", level: 4, parent: E4_2_3,
  pcf_id: 10291,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupplierContract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupplierContract, place: "inside" },
    { record: SupplierPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("avoid any loss of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
