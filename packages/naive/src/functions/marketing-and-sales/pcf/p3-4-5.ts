// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3_5, E3_4, E3_5_2 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../metamodel/derivations.ts";
import { MetricTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerMeasuresComputation = owed("customer-measures", "computation", "a computation with no module yet");
const CustomerManagementMeasuresDecision = owed("customer-management-measures", "decision", "a decision kind with no module yet", "customer management measures");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerMeasuresStoppedExplainingResults = owed("customer-measures-stopped-explaining-results", "trigger", "an event with no module yet", "the customer measures stop explaining results");
const SegmentBecamePrimary = owed("segment-became-primary", "trigger", "an event with no module yet", "a segment becomes primary");

// APQC PCF 8.0, element 10133, name: "Establish customer management measures"
// APQC PCF 8.0, element 10133, definition: "Identifying the appropriate measures that can represent key attributes of the customer management function. Select measures to track customer activity, feedback, satisfaction, organizational responsiveness to customer needs, and general data on how the organization is managing customer accounts, leads, and contacts. Build on customer and market intelligence to identify metrics gauging aspects related to customer management. Select measures based on the nature of the business, the type and size of customer base, strategic goals, and the model used to structure sales and customer relationships."
// Ours, printed from the slots below, name: "Choose each metric of the care and keeping of customers"
// Ours, printed from the slots below, definition: "Choose each metric of the care and keeping of customers, so that how the care and keeping of customers is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the customer management measures decision. What is measured is stated by the sales order record, the support case record and the product market fit record. It is worked out by the customer management measures decision. The latest reading is customer measures, which process 3.3.5 computes. Later readings are compared with nothing, because no record says which earlier reading later ones are compared with. The target, and the bands around it, are stated by the customer management measures decision. Who answers for it is stated by nothing, because the decision does not say who answers for each measure. It starts when a segment becomes primary or the customer measures stop explaining results. It reads the segment, stakeholder profile, support case and product market fit records. It is held to the decision rights record. The marketing and sales agent performs it. It records the customer management measures decision."
export const e3_4_5: Element = {
  id: "3.4.5", level: 3, parent: E3_4,
  pcf_id: 10133,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: E3_5_2, words: "the care and keeping of customers" }, {
    question: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SalesOrder }, { record: SupportCase }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    calculation: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which earlier reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ decision: CustomerManagementMeasuresDecision }, TEMPLATE_DRAFT),
    owner: proposed({ none: "the decision does not say who answers for each measure" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerManagementMeasuresDecision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentBecamePrimary },
    { kind: "event", ref: CustomerMeasuresStoppedExplainingResults },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify metrics gauging aspects related to customer management", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
