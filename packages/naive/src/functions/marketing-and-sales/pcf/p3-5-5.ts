// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3_3, E3_5, E3_5_5, E3_5_5_1 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_1_5 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PartnerResultsComputation } from "../../metamodel/owed-computations.ts";
import { MarketingContent, PartnerAgreement, PartnerResults, Relationship } from "../../metamodel/owed-records.ts";
import { Founder, MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { PartnerAgreementSigned, PartnerReviewDue } from "../../metamodel/owed-triggers.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../records/types/publish-terms.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10187, name: "Manage sales partners and alliances"
// APQC PCF 8.0, element 10187, definition: "Managing the organization's partners and alliances, with the objective of maximizing revenue. Train partners regarding the organization's portfolio of products/services. Craft sales forecasts. Examine their performance. Manage all data held by the organization on these partners."
export const e3_5_5: Element = {
  id: "3.5.5", level: 3, parent: E3_5,
  pcf_id: 10187,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Relationship, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: PartnerResults, type: "computed", place: "inside", by: PartnerResultsComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PartnerAgreementSigned },
    { kind: "schedule", ref: PartnerReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10211, name: "Provide sales and product/service training to sales partners/alliances"
// APQC PCF 8.0, element 10211, definition: "Imparting guidance and instruction to sales partners/alliances concerning products/services. Distribute literature about the organization's products/services. Conduct workshops. Disseminate useful media content to engage and enlighten partners. Create communities through group engagements."
export const e3_5_5_1: Element = {
  id: "3.5.5.1", level: 4, parent: E3_5_5,
  pcf_id: 10211,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20019, name: "Provide certification enablement training"
// APQC PCF 8.0, element 20019, definition: "Provide training and certification to develop strategies for marketing-driven sales."
export const e3_5_5_1_1: Element = {
  id: "3.5.5.1.1", level: 5, parent: E3_5_5_1,
  pcf_id: 20019,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to develop strategies for marketing - driven sales", DEFINITION_CUE, 0.98),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20020, name: "Manage certifications and skills"
// APQC PCF 8.0, element 20020, definition: "Reviewing, processing and issuing certifications and accrediting skills and competencies."
export const e3_5_5_1_2: Element = {
  id: "3.5.5.1.2", level: 5, parent: E3_5_5_1,
  pcf_id: 20020,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("certificate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Interaction, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20021, name: "Provide support to partners/alliances"
// APQC PCF 8.0, element 20021, definition: "Backing sales partners and strategic alliances."
export const e3_5_5_1_3: Element = {
  id: "3.5.5.1.3", level: 5, parent: E3_5_5_1,
  pcf_id: 20021,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 18641, name: "Provide marketing materials to sales partners/alliances"
// APQC PCF 8.0, element 18641, definition: "Distributing marketing materials and sales brochures to entities that the company partners with."
export const e3_5_5_2: Element = {
  id: "3.5.5.2", level: 4, parent: E3_5_5,
  pcf_id: 18641,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingContent, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10214, name: "Evaluate partner/alliance results"
// APQC PCF 8.0, element 10214, definition: "Examining the performance of its partners/alliances in selling its products/services. Use metrics such as growth in revenue generated, conversion rate, and total outreach to customers for assessing the performance results."
export const e3_5_5_3: Element = {
  id: "3.5.5.3", level: 4, parent: E3_5_5,
  pcf_id: 10214,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PartnerResults, type: "computed", place: "inside", by: PartnerResultsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 14209, name: "Manage sales partner/alliance master data"
// APQC PCF 8.0, element 14209, definition: "Managing the repository of data relating to the organization's partners/alliances over time. Store, maintain, access, revise, and use all data on partners/alliances. Manage data. Ensure its security. Determine legitimate use cases that are beneficial to the organization."
export const e3_5_5_4: Element = {
  id: "3.5.5.4", level: 4, parent: E3_5_5,
  pcf_id: 14209,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
