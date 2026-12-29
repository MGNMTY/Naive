import { BUSINESS } from "../../../../core/element-id.ts";
import { E12_4_9 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AgreementTemplate, SupplierTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FunctionSwitchControl, OpenObligationsRequest, SourcingPolicyAndItsControlsControl, SupplierContract, SupplierPerformance, SupplierPerformanceComputation, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4, E4_2, E4_2_5_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ProcurementPlan } from "../../../../records/types/procurement-plan.record.ts";
import { QualityStandard } from "../../../../records/types/quality-standard.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const PlanNeedWithoutApprovedSupplier = owed("plan-need-without-approved-supplier", "trigger", "an event with no module yet", "a plan names a need no approved supplier meets");
const RequestNeedWithoutApprovedSupplier = owed("request-need-without-approved-supplier", "trigger", "a request with no module yet", "a request names a need no approved supplier meets");
const SupplierContractNoticeDue = owed("supplier-contract-notice-due", "trigger", "a schedule with no module yet", "a supplier contract nears its notice date");
const DistributionPolicyReviewRelationshipRequested = owed("distribution-policy-review-relationship-requested", "trigger", "a request with no module yet", "the review of distribution planning policies asks for a relationship");
const LogisticsGovernanceRelationshipRequested = owed("logistics-governance-relationship-requested", "trigger", "a request with no module yet", "logistics governance asks for a relationship");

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
