// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4, E4_2, E4_2_1_4, E4_2_3, E4_2_3_3, E4_2_5_2 } from "./handles.ts";
import { E12_4_9 } from "../../external-relationships/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, AssessmentTemplate, SupplierTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../records/types/procurement-plan.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const SupplyMatchComputation = owed("supply-match", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const SourcingPolicyAndItsControlsControl = owed("sourcing-policy-and-its-controls", "control", "a rule the function views name, with no module yet", "sourcing policy and its controls");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");
const SupplierContract = owed("supplier-contract", "record-type", "the function views name it; its schema is not built");
const SupplierPerformance = owed("supplier-performance", "record-type", "a derived record type with no module yet");
const OpenObligationsRequest = owed("open-obligations", "request", "a request kind with no module yet", "open obligations");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DistributionPolicyReviewRelationshipRequested = owed("distribution-policy-review-relationship-requested", "trigger", "a request with no module yet", "the review of distribution planning policies asks for a relationship");
const LogisticsGovernanceRelationshipRequested = owed("logistics-governance-relationship-requested", "trigger", "a request with no module yet", "logistics governance asks for a relationship");
const PlanNeedWithoutApprovedSupplier = owed("plan-need-without-approved-supplier", "trigger", "an event with no module yet", "a plan names a need no approved supplier meets");
const RequestNeedWithoutApprovedSupplier = owed("request-need-without-approved-supplier", "trigger", "a request with no module yet", "a request names a need no approved supplier meets");
const SupplierContractNoticeDue = owed("supplier-contract-notice-due", "trigger", "a schedule with no module yet", "a supplier contract nears its notice date");

// APQC PCF 8.0, element 10278, name: "Select suppliers and develop/maintain contracts"
// APQC PCF 8.0, element 10278, definition: "Evaluating supplier options to select the most effective and efficient suppliers. Validate selected suppliers. Establish and manage supplier contracts. Suggested KPI"
// Ours, printed from the slots below, name: "Choose each supplier of anything the business buys"
// Ours, printed from the slots below, definition: "Choose each supplier of anything the business buys, so that the business can count on where anything the business buys comes from, and on what it pays for it. The person or organization is stated by the supplier record. What it supplies is stated by the supplier record. On what terms is stated by the supplier contract record. How well it does is seen from supplier performance, which activity 4.2.5.2 computes. How far the business relies on it is stated by the supplier record. Who could replace it is stated by the supplier record. Its other object is the agreement on what each supplier provides and is paid, so that each side knows what it promised about what each supplier provides and is paid, and can hold the other to it. Who is bound is stated by the supplier contract record. What each side must do is stated by the supplier contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the supplier contract record. Whether it is kept is seen from supplier performance, which activity 4.2.5.2 computes. What follows when it is not kept is stated by the supplier contract record. It starts when a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship or logistics governance asks for a relationship. It reads the procurement plan, quality standard, risk, budget and supplier performance records. It is held to the function switch, sourcing policy and its controls and decision rights records. The supply chain agent performs it. It writes the supplier and supplier contract records. It raises a request to open obligations."
export const e4_2_3: Element = {
  id: "4.2.3", level: 3, parent: E4_2,
  pcf_id: 10278,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SupplierTemplate, { of: Supplier, words: "anything the business buys" }, {
    who: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    supplies: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    terms: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    does: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    relied_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    instead: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AgreementTemplate, { of: SupplierContract, words: "what each supplier provides and is paid" }, {
      parties: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
      promises: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
      signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      term: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
      kept: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
      broken: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to select the most effective and efficient suppliers", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: proposed([{"to":E12_4_9,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10288, name: "Select suppliers"
// APQC PCF 8.0, element 10288, definition: "Evaluating the pros and cons of various suppliers. Choose the most appropriate and cost-effective suppliers on the basis of their material quality, delivery schedules, and costs."
// Ours, printed from the slots below, name: "Choose each supplier of an item or service that has no approved supplier yet"
// Ours, printed from the slots below, definition: "Choose each supplier of an item or service that has no approved supplier yet, so that the business can count on where an item or service that has no approved supplier yet comes from, and on what it pays for it. The person or organization is stated by the supplier record. What it supplies is stated by the supplier record. On what terms is stated by the supplier record. How well it does is seen from supplier performance, which activity 4.2.5.2 computes. How far the business relies on it is stated by the supplier record. Who could replace it is stated by the supplier record and supply match, which activity 4.2.1.4 computes. It starts when a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship or logistics governance asks for a relationship. It reads the procurement plan, quality standard and supplier performance records. It is held to the sourcing policy and its controls record. The supply chain agent performs it. It writes the supplier record."
export const e4_2_3_1: Element = {
  id: "4.2.3.1", level: 4, parent: E4_2_3,
  pcf_id: 10288,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SupplierTemplate, { of: ProcurementPlan, words: "an item or service that has no approved supplier yet" }, {
    who: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    supplies: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    terms: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    does: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    relied_on: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    instead: proposed([{ record: Supplier }, { computed: SupplyMatchComputation, from: E4_2_1_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: SupplierPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SourcingPolicyAndItsControlsControl, source: E4_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10289, name: "Certify and validate suppliers"
// APQC PCF 8.0, element 10289, definition: "Validating the supply sources, and provide certification as an official supplier."
// Ours, printed from the slots below, name: "Make the assessment of a chosen supplier the business has not yet approved"
// Ours, printed from the slots below, definition: "Make the assessment of a chosen supplier the business has not yet approved, so that whether a chosen supplier the business has not yet approved is good enough is known from evidence, and something is done about it. What is looked at is stated by the supplier record. It is held against the quality standard record and the policy record. The evidence is stated by the supplier record and the risk record. What was found is stated by the supplier record. Who judges is stated by the decision rights record. What is done about it is stated by the supplier record. It starts when a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship or logistics governance asks for a relationship. It reads the supplier, quality standard and risk records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the supplier record."
export const e4_2_3_2: Element = {
  id: "4.2.3.2", level: 4, parent: E4_2_3,
  pcf_id: 10289,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Supplier, words: "a chosen supplier the business has not yet approved" }, {
    of: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    against: proposed([{ record: QualityStandard }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Supplier }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10290, name: "Negotiate and establish contracts"
// APQC PCF 8.0, element 10290, definition: "Legally binding suppliers with the company. Negotiate contracts individually with all the suppliers that include the promised material delivery, the delivery dates and duration, etc."
// Ours, printed from the slots below, name: "Negotiate the agreement on what an approved supplier delivers, when and at what price"
// Ours, printed from the slots below, definition: "Negotiate the agreement on what an approved supplier delivers, when and at what price, so that each side knows what it promised about what an approved supplier delivers, when and at what price, and can hold the other to it. Who is bound is stated by the supplier contract record. What each side must do is stated by the supplier contract record and a request to open obligations that activity 4.2.3.3 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the supplier contract record. Whether it is kept is seen from supplier performance, which activity 4.2.5.2 computes. What follows when it is not kept is stated by the supplier contract record. It starts when the supplier record is written. It reads the supplier, procurement plan and budget records. It is held to the sourcing policy and its controls and decision rights records. The founder performs it. It writes the supplier contract record. It raises a request to open obligations."
export const e4_2_3_3: Element = {
  id: "4.2.3.3", level: 4, parent: E4_2_3,
  pcf_id: 10290,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: Supplier, words: "what an approved supplier delivers, when and at what price" }, {
    parties: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    promises: proposed([{ record: SupplierContract }, { request: OpenObligationsRequest, raised_by: E4_2_3_3 }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    broken: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10291, name: "Manage contracts"
// APQC PCF 8.0, element 10291, definition: "Keeping contracts up-to-date with routine evaluation. Maintain order and discipline with the contracts in order to avoid any loss of information and mishaps."
// Ours, printed from the slots below, name: "Manage the agreement on supplies already under contract"
// Ours, printed from the slots below, definition: "Manage the agreement on supplies already under contract, so that each side knows what it promised about supplies already under contract, and can hold the other to it. Who is bound is stated by the supplier contract record. What each side must do is stated by the supplier contract record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the supplier contract record. Whether it is kept is seen from supplier performance, which activity 4.2.5.2 computes. What follows when it is not kept is stated by the supplier contract record. It starts when a plan names a need no approved supplier meets, a request names a need no approved supplier meets, a supplier contract nears its notice date, the review of distribution planning policies asks for a relationship or logistics governance asks for a relationship. It reads the supplier contract and supplier performance records. It is held to the decision rights record. The founder performs it. It writes the supplier contract record."
export const e4_2_3_4: Element = {
  id: "4.2.3.4", level: 4, parent: E4_2_3,
  pcf_id: 10291,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AgreementTemplate, { of: SupplierContract, words: "supplies already under contract" }, {
    parties: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    promises: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    broken: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplierContract, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupplierContract, place: "inside" },
    { record: SupplierPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid any loss of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
