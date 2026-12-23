// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_3_5, E3_5, E3_5_2, E3_5_2_5 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CustomerTemplate, DecisionTemplate, InformationTemplate, PerformanceTemplate, PlanTemplate, RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerMeasuresComputation = owed("customer-measures", "computation", "a computation with no module yet");
const CommitAndEndAreAPersonsActsControl = owed("commit-and-end-are-a-persons-acts", "control", "a rule the function views name, with no module yet", "rule that committing and ending are a person's acts");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const SalesResourceAllocationDecision = owed("sales-resource-allocation", "decision", "a decision kind with no module yet", "sales resource allocation");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const CustomerMeasures = owed("customer-measures", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const KeyAccountPlanReviewDue = owed("key-account-plan-review-due", "trigger", "a schedule with no module yet", "a key account plan's review falls due");
const OpportunityWon = owed("opportunity-won", "trigger", "an event with no module yet", "an opportunity is won");
const SalesOrderAccepted = owed("sales-order-accepted", "trigger", "an event with no module yet", "a sales order is accepted");

// APQC PCF 8.0, element 10183, name: "Manage customers and accounts"
// APQC PCF 8.0, element 10183, definition: "Managing the customer's expectations, with the intent of responsibly increasing the sale of the organization's products/services. Create a systematic method for governing sales, using sales forecasts and customer management measures. Develop a blueprint to manage relationships with customers and the data it holds on them, as well as the sale of its products/services to these customers. Devise a recipe for handling the organization's key customers in order to manage their expectations with tact and responsibility while maximizing revenue."
// Ours, printed from the slots below, name: "Look after each customer of the product range"
// Ours, printed from the slots below, definition: "Look after each customer of the product range, so that the business knows whom the product range serves, and gives them reason to stay. Who they are is stated by the relationship record and the customer account record. What they need is stated by the stakeholder profile record. What they have bought is stated by the sales order record. What they are worth to the business is seen from customer measures, which process 3.3.5 computes and the sales order record. How content they are is seen from customer measures, which process 3.3.5 computes and the support case record. What they were promised is stated by the customer contract record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the opportunity, sales order, relationship, support case, service engagement and customer measures records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the customer account and relationship records."
export const e3_5_2: Element = {
  id: "3.5.2", level: 3, parent: E3_5,
  pcf_id: 10183,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("look after", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerTemplate, { of: Relationship, words: "the product range" }, {
    who: proposed([{ record: Relationship }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    bought: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    worth: proposed([{ computed: CustomerMeasuresComputation, from: E3_3_5 }, { record: SalesOrder }], TEMPLATE_DRAFT),
    content: proposed([{ computed: CustomerMeasuresComputation, from: E3_3_5 }, { record: SupportCase }], TEMPLATE_DRAFT),
    promised: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: CommitAndEndAreAPersonsActsControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: OpportunityWon },
    { kind: "event", ref: SalesOrderAccepted },
    { kind: "schedule", ref: KeyAccountPlanReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20013, name: "Select key customers/accounts"
// APQC PCF 8.0, element 20013, definition: "Choosing principal clients that are vital for the company."
// Ours, printed from the slots below, name: "Make the decision about which customers get the closest care"
// Ours, printed from the slots below, definition: "Make the decision about which customers get the closest care, so that the choice about which customers get the closest care is made once, by the one who may make it, for reasons that can be read later. The question is stated by the customer account record. What could be chosen is stated by the customer account record. The options are judged by customer measures, which process 3.3.5 computes. What is known about each option is stated by the sales order record and customer measures, which process 3.3.5 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the customer account record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the customer account, sales order and customer measures records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_1: Element = {
  id: "3.5.2.1", level: 4, parent: E3_5_2,
  pcf_id: 20013,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CustomerAccount, words: "which customers get the closest care" }, {
    question: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    options: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    criteria: proposed({ computed: CustomerMeasuresComputation, from: E3_3_5 }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11173, name: "Develop sales/key account plan"
// APQC PCF 8.0, element 11173, definition: "Creating a plan for managing the accounts of key customers in order to better maintain relationships with them. Chart a scheme for managing sales. Create a plan for administering accounts of the significant and most important customers of the organization. Coordinate the accounts of principal clients."
// Ours, printed from the slots below, name: "Develop the plan for keeping and growing each key customer"
// Ours, printed from the slots below, definition: "Develop the plan for keeping and growing each key customer, so that those who work on keeping and growing each key customer reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer account record. The work that gets there is stated by the customer account record and the opportunity record. Who does each part is stated by the sales resource allocation decision. By when each part is done is stated by the customer account record. The money and hours it may use are stated by nothing, because no record says how much one key customer's plan may cost. What it takes for granted is stated by the relationship record and customer measures, which process 3.3.5 computes. Whether it is on course is seen from the sales order record and customer measures, which process 3.3.5 computes. It is approved only by the decision rights record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the customer account, relationship, opportunity and customer measures records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_2: Element = {
  id: "3.5.2.2", level: 4, parent: E3_5_2,
  pcf_id: 11173,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerAccount, words: "keeping and growing each key customer" }, {
    result: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    work: proposed([{ record: CustomerAccount }, { record: Opportunity }], TEMPLATE_DRAFT),
    who: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says how much one key customer's plan may cost" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Relationship }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    progress: proposed([{ record: SalesOrder }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerMeasures, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20014, name: "Manage sales/key account plan"
// APQC PCF 8.0, element 20014, definition: "Handling the accounts of important clients."
// Ours, printed from the slots below, name: "Track the performance of each key customer's plan"
// Ours, printed from the slots below, definition: "Track the performance of each key customer's plan, so that where each key customer's plan falls short is seen while there is still time to act. What was expected is stated by the customer account record. What happened is stated by the sales order record, the support case record and the service engagement record. How far apart the two are is the customer account record. Why they differ is stated by the support case record and the service engagement record. What is done about it is stated by the customer account record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the customer account, opportunity, sales order, support case and service engagement records. It is held to the decision rights record and the rule that committing and ending are a person's acts. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_3: Element = {
  id: "3.5.2.3", level: 4, parent: E3_5_2,
  pcf_id: 20014,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: CustomerAccount, words: "each key customer's plan" }, {
    expected: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { record: SupportCase }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    gap: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    causes: proposed([{ record: SupportCase }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    answer: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11174, name: "Manage customer relationships"
// APQC PCF 8.0, element 11174, definition: "Managing the organization's relationship with its customers, by systematically coordinating interactions over multiple touch points, on a regular basis. Coordinate the organization's efforts to reach out to its customers. Create and manage effective touch points for interactions from the customers, which could include emails, social-media interactions, newsletters, and direct conversations."
// Ours, printed from the slots below, name: "Keep up the relationship with each customer"
// Ours, printed from the slots below, definition: "Keep up the relationship with each customer, so that each customer and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the sales order record. What the business owes them is stated by the customer contract record and the service engagement record. Who speaks to them, and how often, is stated by nothing, because no record says who speaks to each customer, or how often. What has passed between them is stated by the interaction record and the support case record. How it stands now is seen from the relationship record. It starts when an opportunity is won, a sales order is accepted or a key account plan's review falls due. It reads the relationship, sales order, support case and service engagement records. It is held to the rule that committing and ending are a person's acts. The founder performs it. It writes the relationship record."
export const e3_5_2_4: Element = {
  id: "3.5.2.4", level: 4, parent: E3_5_2,
  pcf_id: 11174,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "each customer" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    owed: proposed([{ record: CustomerContract }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    contact: proposed({ none: "no record says who speaks to each customer, or how often" }, TEMPLATE_DRAFT),
    history: proposed([{ record: Interaction }, { record: SupportCase }], TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: CommitAndEndAreAPersonsActsControl, source: E3_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14208, name: "Manage customer master data"
// APQC PCF 8.0, element 14208, definition: "Managing the corpus of data relating all customers acquired over time. Manage the storage, maintenance, access, revision, and usage of all data on customers. Ensure its security, and determine legitimate use cases that are beneficial to the organization."
// Ours, printed from the slots below, name: "Manage the information about every customer"
// Ours, printed from the slots below, definition: "Manage the information about every customer, so that anyone who may see it can rely on what is on record about every customer. What it says is stated by the customer account record and the party record. Where it comes from is stated by the sales order record and the relationship record. What it is used for is stated by the sales order record and customer measures, which process 3.3.5 computes. That it is right is shown by the party record. Who may see and change it is stated by the decision rights record and the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account, relationship and sales order records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_5: Element = {
  id: "3.5.2.5", level: 4, parent: E3_5_2,
  pcf_id: 14208,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.55), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "every customer" }, {
    holds: proposed([{ record: CustomerAccount }, { record: Party }], TEMPLATE_DRAFT),
    source: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: SalesOrder }, { computed: CustomerMeasuresComputation, from: E3_3_5 }], TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed([{ record: DecisionRights }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16598, name: "Collect and merge internal and third-party customer information"
// APQC PCF 8.0, element 16598, definition: "Gathering the data about customers. Combine the information available locally with the data obtained from external sources."
// Ours, printed from the slots below, name: "Bring together the information about a customer from the business's own records and outside sources"
// Ours, printed from the slots below, definition: "Bring together the information about a customer from the business's own records and outside sources, so that anyone who may see it can rely on what is on record about a customer from the business's own records and outside sources. What it says is stated by the customer account record. Where it comes from is stated by the relationship record, the sales order record and the party record. What it is used for is stated by the customer account record. That it is right is shown by nothing, because nothing says which source is right when two disagree about a customer. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account, relationship and sales order records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_5_1: Element = {
  id: "3.5.2.5.1", level: 5, parent: E3_5_2_5,
  pcf_id: 16598,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("bring together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "a customer from the business's own records and outside sources" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: SalesOrder }, { record: Party }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing says which source is right when two disagree about a customer" }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16599, name: "De-duplicate customer data"
// APQC PCF 8.0, element 16599, definition: "Eliminating redundant information in customer data."
// Ours, printed from the slots below, name: "Merge the information about a customer recorded more than once"
// Ours, printed from the slots below, definition: "Merge the information about a customer recorded more than once, so that anyone who may see it can rely on what is on record about a customer recorded more than once. What it says is stated by the customer account record. Where it comes from is stated by the customer account record and the relationship record. What it is used for is stated by the customer account record. That it is right is shown by the party record. Who may see and change it is stated by the decision rights record. How long it is kept is stated by the access and retention decision. It starts when the relationship record is written. It reads the customer account and relationship records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the customer account record."
export const e3_5_2_5_2: Element = {
  id: "3.5.2.5.2", level: 5, parent: E3_5_2_5,
  pcf_id: 16599,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("merge", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerAccount, words: "a customer recorded more than once" }, {
    holds: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    source: proposed([{ record: CustomerAccount }, { record: Relationship }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    correct: proposed({ record: Party }, TEMPLATE_DRAFT),
    access: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
