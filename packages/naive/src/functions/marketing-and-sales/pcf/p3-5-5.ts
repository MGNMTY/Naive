// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3_3, E3_5, E3_5_5, E3_5_5_1, E3_5_5_3 } from "./handles.ts";
import { E13_7_3, E13_8_5, E13_8_6, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_1_5 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CompetenceTemplate, InformationTemplate, PerformanceTemplate, RelationshipTemplate, ResourceTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../records/types/publish-terms.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PartnerResultsComputation = owed("partner-results", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const MarketingContent = owed("marketing-content", "record-type", "the function views name it; its schema is not built");
const PartnerAgreement = owed("partner-agreement", "record-type", "the function views name it; its schema is not built");
const PartnerResults = owed("partner-results", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PartnerAgreementSigned = owed("partner-agreement-signed", "trigger", "an event with no module yet", "a partner agreement is signed");
const PartnerReviewDue = owed("partner-review-due", "trigger", "a schedule with no module yet", "a partner's review falls due");

// APQC PCF 8.0, element 10187, name: "Manage sales partners and alliances"
// APQC PCF 8.0, element 10187, definition: "Managing the organization's partners and alliances, with the objective of maximizing revenue. Train partners regarding the organization's portfolio of products/services. Craft sales forecasts. Examine their performance. Manage all data held by the organization on these partners."
// Ours, printed from the slots below, name: "Manage the relationship with companies that already sell for the business"
// Ours, printed from the slots below, definition: "Manage the relationship with companies that already sell for the business, so that companies that already sell for the business and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the sales order record and partner results, which activity 3.5.5.3 computes. What the business owes them is stated by the partner agreement record. Who speaks to them, and how often, is stated by the partner record. What has passed between them is stated by the interaction record. How it stands now is seen from partner results, which activity 3.5.5.3 computes and the relationship record. It starts when a partner agreement is signed or a partner's review falls due. It reads the partner agreement, relationship, marketing content, publish terms, opportunity and sales order records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the relationship and interaction records. It computes partner results."
export const e3_5_5: Element = {
  id: "3.5.5", level: 3, parent: E3_5,
  pcf_id: 10187,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "companies that already sell for the business" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed([{ record: SalesOrder }, { computed: PartnerResultsComputation, from: E3_5_5_3 }], TEMPLATE_DRAFT),
    owed: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    contact: proposed({ record: Partner }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed([{ computed: PartnerResultsComputation, from: E3_5_5_3 }, { record: Relationship }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E3_3_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10211, name: "Provide sales and product/service training to sales partners/alliances"
// APQC PCF 8.0, element 10211, definition: "Imparting guidance and instruction to sales partners/alliances concerning products/services. Distribute literature about the organization's products/services. Conduct workshops. Disseminate useful media content to engage and enlighten partners. Create communities through group engagements."
// Ours, printed from the slots below, name: "Give the training in selling the business's products as a partner"
// Ours, printed from the slots below, definition: "Give the training in selling the business's products as a partner, so that people can do what selling the business's products as a partner asks of them, and not only recall it. What people cannot do yet is stated by nothing, because no record says what a partner cannot do yet. Who is trained is stated by the relationship record and the partner agreement record. What they learn is stated by the marketing content record. When it happens, and who gives it, is stated by the interaction record. That they can do it now is shown by partner results, which activity 3.5.5.3 computes. It starts when a partner agreement is signed or a partner's review falls due. It reads the partner agreement, relationship and marketing content records. It is held to the publication policy record. The founder performs it. It writes the interaction record."
export const e3_5_5_1: Element = {
  id: "3.5.5.1", level: 4, parent: E3_5_5,
  pcf_id: 10211,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Relationship, words: "selling the business's products as a partner" }, {
    gap: proposed({ none: "no record says what a partner cannot do yet" }, TEMPLATE_DRAFT),
    who: proposed([{ record: Relationship }, { record: PartnerAgreement }], TEMPLATE_DRAFT),
    content: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    worked: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20019, name: "Provide certification enablement training"
// APQC PCF 8.0, element 20019, definition: "Provide training and certification to develop strategies for marketing-driven sales."
// Ours, printed from the slots below, name: "Give the training in earning a partner certificate"
// Ours, printed from the slots below, definition: "Give the training in earning a partner certificate, so that people can do what earning a partner certificate asks of them, and not only recall it. What people cannot do yet is stated by nothing, because no record says which skill a partner lacks for its certificate. Who is trained is stated by the relationship record and the partner agreement record. What they learn is stated by the marketing content record. When it happens, and who gives it, is stated by the interaction record. That they can do it now is shown by the interaction record. It starts when a partner agreement is signed or a partner's review falls due. It reads the partner agreement, relationship and marketing content records. It is held to the publication policy record. The founder performs it. It writes the interaction record."
export const e3_5_5_1_1: Element = {
  id: "3.5.5.1.1", level: 5, parent: E3_5_5_1,
  pcf_id: 20019,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Relationship, words: "earning a partner certificate" }, {
    gap: proposed({ none: "no record says which skill a partner lacks for its certificate" }, TEMPLATE_DRAFT),
    who: proposed([{ record: Relationship }, { record: PartnerAgreement }], TEMPLATE_DRAFT),
    content: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    worked: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to develop strategies for marketing - driven sales", DEFINITION_CUE, 0.98),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20020, name: "Manage certifications and skills"
// APQC PCF 8.0, element 20020, definition: "Reviewing, processing and issuing certifications and accrediting skills and competencies."
// Ours, printed from the slots below, name: "Certify each competence of a trained sales partner"
// Ours, printed from the slots below, definition: "Certify each competence of a trained sales partner, so that the business knows what a trained sales partner can be relied on to do, what must be bought or learned, and what others cannot easily copy. The one who has the ability is stated by the relationship record. The result it reaches is stated by nothing, because no record says what each partner certificate stands for. It has been shown by the interaction record. What keeps others from copying it is stated by nothing, because a partner certificate is not meant to be hard to copy. It rests on the interaction record and the marketing content record. It is kept up by the interaction record. It starts when a partner agreement is signed or a partner's review falls due. It reads the interaction, relationship and partner agreement records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the interaction record."
export const e3_5_5_1_2: Element = {
  id: "3.5.5.1.2", level: 5, parent: E3_5_5_1,
  pcf_id: 20020,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("certify", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompetenceTemplate, { of: Relationship, words: "a trained sales partner" }, {
    holder: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    result: proposed({ none: "no record says what each partner certificate stands for" }, TEMPLATE_DRAFT),
    proof: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    hard_to_copy: proposed({ none: "a partner certificate is not meant to be hard to copy" }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: Interaction }, { record: MarketingContent }], TEMPLATE_DRAFT),
    upkeep: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Interaction, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20021, name: "Provide support to partners/alliances"
// APQC PCF 8.0, element 20021, definition: "Backing sales partners and strategic alliances."
// Ours, printed from the slots below, name: "Give the resources for the selling that partners do day to day"
// Ours, printed from the slots below, definition: "Give the resources for the selling that partners do day to day, so that the work of the selling that partners do day to day is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the partner agreement record and the relationship record. What is there is stated by the marketing content record. When it is needed is stated by the interaction record. Where it comes from is stated by the partner agreement record. What it costs is stated by nothing, because no record says what helping partners costs. What happens when there is not enough is stated by nothing, because no record says what happens when a partner's call for help goes unmet. It starts when a partner agreement is signed or a partner's review falls due. It reads the relationship, partner agreement and marketing content records. It is held to the publication policy record. The founder performs it. It writes the interaction record."
export const e3_5_5_1_3: Element = {
  id: "3.5.5.1.3", level: 5, parent: E3_5_5_1,
  pcf_id: 20021,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Relationship, words: "the selling that partners do day to day" }, {
    what: proposed([{ record: PartnerAgreement }, { record: Relationship }], TEMPLATE_DRAFT),
    have: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    from: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what helping partners costs" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens when a partner's call for help goes unmet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
    { record: MarketingContent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_5_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18641, name: "Provide marketing materials to sales partners/alliances"
// APQC PCF 8.0, element 18641, definition: "Distributing marketing materials and sales brochures to entities that the company partners with."
// Ours, printed from the slots below, name: "Send the resources for partners' own marketing"
// Ours, printed from the slots below, definition: "Send the resources for partners' own marketing, so that the work of partners' own marketing is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the partner agreement record. What is there is stated by the marketing content record. When it is needed is stated by nothing, because no record says when a partner needs its material. Where it comes from is stated by the marketing content record. What it costs is stated by nothing, because no record says what making material for partners costs. What happens when there is not enough is stated by nothing, because no record says what a partner uses when there is no approved material. It starts when a partner agreement is signed or a partner's review falls due. It reads the marketing content, publish terms, partner agreement and relationship records. It is held to the publication policy record. The founder performs it. It writes the relationship record."
export const e3_5_5_2: Element = {
  id: "3.5.5.2", level: 4, parent: E3_5_5,
  pcf_id: 18641,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: MarketingContent, words: "partners' own marketing" }, {
    what: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    have: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    when: proposed({ none: "no record says when a partner needs its material" }, TEMPLATE_DRAFT),
    from: proposed({ record: MarketingContent }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what making material for partners costs" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what a partner uses when there is no approved material" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10214, name: "Evaluate partner/alliance results"
// APQC PCF 8.0, element 10214, definition: "Examining the performance of its partners/alliances in selling its products/services. Use metrics such as growth in revenue generated, conversion rate, and total outreach to customers for assessing the performance results."
// Ours, printed from the slots below, name: "Evaluate the performance of each sales partner"
// Ours, printed from the slots below, definition: "Evaluate the performance of each sales partner, so that where each sales partner falls short is seen while there is still time to act. What was expected is stated by the partner agreement record. What happened is stated by the sales order record and the opportunity record. How far apart the two are is partner results, which activity 3.5.5.3 computes. Why they differ is stated by nothing, because no record says why a partner sells more or less than agreed. What is done about it is stated by nothing, because no record says what is done when a partner falls short. It starts when a partner agreement is signed or a partner's review falls due. It reads the partner agreement, opportunity and sales order records. It is held to the publication policy record. The marketing and sales agent performs it. It computes partner results."
export const e3_5_5_3: Element = {
  id: "3.5.5.3", level: 4, parent: E3_5_5,
  pcf_id: 10214,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: PartnerAgreement, words: "each sales partner" }, {
    expected: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: Opportunity }], TEMPLATE_DRAFT),
    gap: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a partner sells more or less than agreed" }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says what is done when a partner falls short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PartnerResults, type: "computed", place: "inside", by: PartnerResultsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14209, name: "Manage sales partner/alliance master data"
// APQC PCF 8.0, element 14209, definition: "Managing the repository of data relating to the organization's partners/alliances over time. Store, maintain, access, revise, and use all data on partners/alliances. Manage data. Ensure its security. Determine legitimate use cases that are beneficial to the organization."
// Ours, printed from the slots below, name: "Manage the information about each sales partner"
// Ours, printed from the slots below, definition: "Manage the information about each sales partner, so that anyone who may see it can rely on what is on record about each sales partner. What it says is stated by the relationship record, the partner agreement record and the partner record. Where it comes from is stated by the relationship record and the partner agreement record. What it is used for is stated by partner results, which activity 3.5.5.3 computes and the partner agreement record. That it is right is shown by the party record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when a partner agreement is signed or a partner's review falls due. It reads the relationship and partner agreement records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the relationship record."
export const e3_5_5_4: Element = {
  id: "3.5.5.4", level: 4, parent: E3_5_5,
  pcf_id: 14209,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "each sales partner" }, {
    holds: proposed([{ record: Relationship }, { record: PartnerAgreement }, { record: Partner }], TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: PartnerAgreement }], TEMPLATE_DRAFT),
    used_for: proposed([{ computed: PartnerResultsComputation, from: E3_5_5_3 }, { record: PartnerAgreement }], TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: PartnerAgreement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
