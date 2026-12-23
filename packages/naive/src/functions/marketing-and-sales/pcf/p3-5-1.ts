// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_1_2, E3_4_1, E3_4_1_3, E3_5, E3_5_1, E3_5_1_6, E3_5_1_8, E3_5_7, E3_5_8 } from "./handles.ts";
import { E13_7_3, E13_8_5 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, AssessmentTemplate, CommunicationTemplate, DecisionTemplate, EventTemplate, InformationTemplate, InvestmentPortfolio, PlanTemplate, ProcessTemplate, RelationshipTemplate, SalesOpportunity } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PipelineComputation = owed("pipeline", "computation", "a computation with no module yet");
const SalesForecastComputation = owed("sales-forecast", "computation", "a computation with no module yet");
const ContactingAPartyIsAPersonsActControl = owed("contacting-a-party-is-a-persons-act", "control", "a rule the function views name, with no module yet", "rule that contacting a party is a person's act");
const NoContactDetailsInAnyRecordControl = owed("no-contact-details-in-any-record", "control", "a rule the function views name, with no module yet", "rule that no record holds contact details");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const SalesResourceAllocationDecision = owed("sales-resource-allocation", "decision", "a decision kind with no module yet", "sales resource allocation");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const Pipeline = owed("pipeline", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LeadArrived = owed("lead-arrived", "trigger", "an event with no module yet", "a lead arrives, inbound, from a campaign or by referral");
const PipelineReviewDue = owed("pipeline-review-due", "trigger", "a schedule with no module yet", "the daily or weekly pipeline review falls due");

// APQC PCF 8.0, element 10182, name: "Manage leads/opportunities"
// APQC PCF 8.0, element 10182, definition: "Generating leads of prospective customers to grow the organization's business. Identify viable customers based on customer and market research. Discover leads through IT applications, cold calling, reference/network development, or other sales and business development techniques. Employ a scoring model qualify the prospective customers into leads, and prioritize them."
// Ours, printed from the slots below, name: "Manage each sales opportunity with possible buyers"
// Ours, printed from the slots below, definition: "Manage each sales opportunity with possible buyers, so that the business spends its selling time on the sales to possible buyers it can win and wants to win. Who may buy is stated by the opportunity record and the relationship record. What they want to solve is stated by the opportunity record. What is offered, and at what price, is stated by the opportunity record and the product record. Who decides on their side, and by when, is stated by the opportunity record. Its likelihood is stated by the opportunity record. What it is worth to the business is stated by the opportunity record. What happens next is stated by the opportunity record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the stakeholder profile, segment, campaign, channel, relationship, product, competitor and goal records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity, relationship and interaction records. It records the sales resource allocation decision. It computes pipeline."
export const e3_5_1: Element = {
  id: "3.5.1", level: 3, parent: E3_5,
  pcf_id: 10182,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SalesOpportunity, { of: Opportunity, words: "possible buyers" }, {
    customer: proposed([{ record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    offer: proposed([{ record: Opportunity }, { record: Product }], TEMPLATE_DRAFT),
    buyer: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    chance: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Opportunity, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: Pipeline, type: "computed", place: "inside", by: PipelineComputation },
    { record: SalesResourceAllocationDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ContactingAPartyIsAPersonsActControl, source: E3 },
    { ref: NoContactDetailsInAnyRecordControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: LeadArrived },
    { kind: "schedule", ref: PipelineReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_7,"kind":"input"},{"to":E3_5_8,"kind":"input"},{"to":E3_4_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10188, name: "Identify potential customers"
// APQC PCF 8.0, element 10188, definition: "Identifying people who can be converted into customers. Leverage personal and professional networks, business research over databases and directories, and secondary research."
// Ours, printed from the slots below, name: "Propose the relationship with anyone who might buy"
// Ours, printed from the slots below, definition: "Propose the relationship with anyone who might buy, so that anyone who might buy and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the segment record. What the business owes them is stated by nothing, because the business owes nothing to someone it has not spoken to yet. Who speaks to them, and how often, is stated by nothing, because no one has spoken to them yet. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the stakeholder profile, segment and relationship records. It is held to the rule that no record holds contact details. The marketing and sales agent performs it. It writes the relationship record."
export const e3_5_1_1: Element = {
  id: "3.5.1.1", level: 4, parent: E3_5_1,
  pcf_id: 10188,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.51), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "anyone who might buy" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: Segment }, TEMPLATE_DRAFT),
    owed: proposed({ none: "the business owes nothing to someone it has not spoken to yet" }, TEMPLATE_DRAFT),
    contact: proposed({ none: "no one has spoken to them yet" }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E3_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10189, name: "Identify/receive leads/opportunities"
// APQC PCF 8.0, element 10189, definition: "Qualifying the prospective customers into credible leads by gauging their behavior against the organization's offering. Triangulate leads to increase the efficiency of sales and marketing efforts. Build a detailed profile of the prospects. Determine what products/services they already use, if they have decision- making authority, their views on the products/services they already use, how prone they are to switch, if the organization's solution better in some attributes than those prospects currently use, etc."
// Ours, printed from the slots below, name: "Receive each sales opportunity with a buyer who has just shown interest"
// Ours, printed from the slots below, definition: "Receive each sales opportunity with a buyer who has just shown interest, so that the business spends its selling time on the sales to a buyer who has just shown interest it can win and wants to win. Who may buy is stated by the opportunity record and the relationship record. What they want to solve is stated by nothing, because no record says what they want to solve until the lead is checked. What is offered, and at what price, is stated by nothing, because nothing is offered to a new lead yet. Who decides on their side, and by when, is stated by nothing, because no record says who decides on their side until the lead is checked. Its likelihood is stated by nothing, because no record says how likely a new lead is before it is checked. What it is worth to the business is stated by the opportunity record. What happens next is stated by the opportunity record. It starts when the relationship record is written. It reads the campaign, channel, interaction and relationship records. It is held to the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_2: Element = {
  id: "3.5.1.2", level: 4, parent: E3_5_1,
  pcf_id: 10189,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SalesOpportunity, { of: Opportunity, words: "a buyer who has just shown interest" }, {
    customer: proposed([{ record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    need: proposed({ none: "no record says what they want to solve until the lead is checked" }, TEMPLATE_DRAFT),
    offer: proposed({ none: "nothing is offered to a new lead yet" }, TEMPLATE_DRAFT),
    buyer: proposed({ none: "no record says who decides on their side until the lead is checked" }, TEMPLATE_DRAFT),
    chance: proposed({ none: "no record says how likely a new lead is before it is checked" }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E3_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18115, name: "Validate and qualify leads/opportunities"
// APQC PCF 8.0, element 18115, definition: "Reviewing the set of potential customers and sales opportunities. Approve the leads that meet company requirements on new businesses."
// Ours, printed from the slots below, name: "Make the assessment of a lead's chance of becoming a sale"
// Ours, printed from the slots below, definition: "Make the assessment of a lead's chance of becoming a sale, so that whether a lead's chance of becoming a sale is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the stakeholder profile record and the segment record. The evidence is stated by the interaction record and the opportunity record. What was found is stated by the opportunity record. Who judges is stated by the opportunity record. What is done about it is stated by the opportunity record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity, stakeholder profile and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_3: Element = {
  id: "3.5.1.3", level: 4, parent: E3_5_1,
  pcf_id: 18115,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Opportunity, words: "a lead's chance of becoming a sale" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed([{ record: StakeholderProfile }, { record: Segment }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    found: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11773, name: "Match opportunities to business strategy"
// APQC PCF 8.0, element 11773, definition: "Aligning sales leads with business objectives."
// Ours, printed from the slots below, name: "Make the assessment of an opportunity's fit with the business's goals"
// Ours, printed from the slots below, definition: "Make the assessment of an opportunity's fit with the business's goals, so that whether an opportunity's fit with the business's goals is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the goal record and the segment record. The evidence is stated by the opportunity record. What was found is stated by the opportunity record. Who judges is stated by the opportunity record. What is done about it is stated by the opportunity record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity, segment and goal records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_4: Element = {
  id: "3.5.1.4", level: 4, parent: E3_5_1,
  pcf_id: 11773,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Opportunity, words: "an opportunity's fit with the business's goals" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Segment }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    found: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    next: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18116, name: "Develop opportunity win plans"
// APQC PCF 8.0, element 18116, definition: "Creating plans about how to close leads and win sales opportunities."
// Ours, printed from the slots below, name: "Develop the plan for winning each sale"
// Ours, printed from the slots below, definition: "Develop the plan for winning each sale, so that those who work on winning each sale reach one result by a date, and each knows their part. The result it is meant to reach is stated by the opportunity record. The work that gets there is stated by the opportunity record. Who does each part is stated by the opportunity record. By when each part is done is stated by the opportunity record. The money and hours it may use are stated by nothing, because no record says how much time or money one sale may take to win. What it takes for granted is stated by the competitor record and the stakeholder profile record. Whether it is on course is seen from the interaction record. It is approved only by the decision rights record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity, stakeholder profile, product and competitor records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_1_5: Element = {
  id: "3.5.1.5", level: 4, parent: E3_5_1,
  pcf_id: 18116,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Opportunity, words: "winning each sale" }, {
    result: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    work: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    who: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    dates: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says how much time or money one sale may take to win" }, TEMPLATE_DRAFT),
    assumptions: proposed([{ record: Competitor }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20011, name: "Manage opportunity pipeline"
// APQC PCF 8.0, element 20011, definition: "Overseeing and planning the acquisition of new customers."
// Ours, printed from the slots below, name: "Manage the portfolio of open sales opportunities"
// Ours, printed from the slots below, definition: "Manage the portfolio of open sales opportunities, so that money and time go to the open sales opportunities that serve the business best, and stop going to the rest. What is in it is stated by the opportunity record. Each is judged by the opportunity record. How much each one gets is stated by the sales resource allocation decision. How the whole is balanced is stated by pipeline, which activity 3.5.1.6 computes. What leaves it, and why, is stated by the opportunity record. Who decides is stated by the decision rights record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the opportunity and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the opportunity record. It computes pipeline."
export const e3_5_1_6: Element = {
  id: "3.5.1.6", level: 4, parent: E3_5_1,
  pcf_id: 20011,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Opportunity, words: "open sales opportunities" }, {
    members: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    judged_by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    share: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
    balance: proposed({ computed: PipelineComputation, from: E3_5_1_6 }, TEMPLATE_DRAFT),
    dropped: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Opportunity, type: "stored", place: "inside" },
    { record: Pipeline, type: "computed", place: "inside", by: PipelineComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10209, name: "Determine sales resource allocation"
// APQC PCF 8.0, element 10209, definition: "Planning the distribution of personnel across various sales functions. Match the capabilities of individual employees with the skill sets needed for specific roles. Seek assistance from HR."
// Ours, printed from the slots below, name: "Make the decision about which sales each person works on"
// Ours, printed from the slots below, definition: "Make the decision about which sales each person works on, so that the choice about which sales each person works on is made once, by the one who may make it, for reasons that can be read later. The question is stated by pipeline, which activity 3.5.1.6 computes. What could be chosen is stated by the people record and the segment record. The options are judged by the goal record and the segment record. What is known about each option is stated by pipeline, which activity 3.5.1.6 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the sales resource allocation decision. It starts when the pipeline record is written. It reads the pipeline, segment and goal records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It records the sales resource allocation decision."
export const e3_5_1_7: Element = {
  id: "3.5.1.7", level: 4, parent: E3_5_1,
  pcf_id: 10209,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: E3_5_1, words: "which sales each person works on" }, {
    question: proposed({ computed: PipelineComputation, from: E3_5_1_6 }, TEMPLATE_DRAFT),
    options: proposed([{ record: People }, { record: Segment }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Segment }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: PipelineComputation, from: E3_5_1_6 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesResourceAllocationDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Pipeline, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10184, name: "Manage customer sales calls"
// APQC PCF 8.0, element 10184, definition: "Managing the entire sales process, from using leads to open sales to closing sales and creating records. Govern all sales activities. Make sales calls based on leads and preparatory work (drafting terms of the sale, creating proposals, suggesting prices, etc.). Close the sale, along with any administrative activities related to data entry and the processing of the sale."
// Ours, printed from the slots below, name: "Manage the process for taking each sale from first call to signed deal"
// Ours, printed from the slots below, definition: "Manage the process for taking each sale from first call to signed deal, so that taking each sale from first call to signed deal comes out the same way each time, whoever does the work. What starts it is stated by the opportunity record. What it takes in is stated by the stakeholder profile record, the product record and the relationship record. The steps are stated by nothing, because no record sets out the steps of a sales conversation. The rules it is held to are stated by the publication policy record. What comes out is stated by the interaction record and the opportunity record. Whether it goes right is seen from the opportunity record. Who answers for it is stated by the opportunity record. It starts when the relationship record is written. It reads the opportunity, relationship, stakeholder profile, product and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the interaction and opportunity records."
export const e3_5_1_8: Element = {
  id: "3.5.1.8", level: 4, parent: E3_5_1,
  pcf_id: 10184,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Opportunity, words: "taking each sale from first call to signed deal" }, {
    start: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    uses: proposed([{ record: StakeholderProfile }, { record: Product }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record sets out the steps of a sales conversation" }, TEMPLATE_DRAFT),
    rules: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    watched: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    owner: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: Opportunity, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_5_1 },
    { ref: ContactingAPartyIsAPersonsActControl, source: E3_5_1 },
    { ref: NoContactDetailsInAnyRecordControl, source: E3_5_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10190, name: "Perform sales calls"
// APQC PCF 8.0, element 10190, definition: "Communicating with customers and prospects with the intent of creating sales opportunities. Reach out to existing and prospective customers through alternate media and networking channels, apart from cold calling/emailing."
// Ours, printed from the slots below, name: "Open the communication about what the business could do for a possible buyer"
// Ours, printed from the slots below, definition: "Open the communication about what the business could do for a possible buyer, so that the people what the business could do for a possible buyer matters to know what they need to know, in time to use it. Whom it is for is stated by the relationship record and the stakeholder profile record. What it says is stated by the opportunity record and the product record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the interaction record. What it changed is seen from the interaction record. It goes out only once approved by the publication policy record. It starts when the relationship record is written. It reads the opportunity, relationship and stakeholder profile records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the interaction record."
export const e3_5_1_8_1: Element = {
  id: "3.5.1.8.1", level: 5, parent: E3_5_1_8,
  pcf_id: 10190,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("open", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Interaction, words: "what the business could do for a possible buyer" }, {
    audience: proposed([{ record: Relationship }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    message: proposed([{ record: Opportunity }, { record: Product }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    effect: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_5_1_8 },
    { ref: ContactingAPartyIsAPersonsActControl, source: E3_5_1_8 },
    { ref: NoContactDetailsInAnyRecordControl, source: E3_5_1_8 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10191, name: "Perform pre-sales activities"
// APQC PCF 8.0, element 10191, definition: "Capitalizing on sales calls by pitching on bids and closing deals. Outline the nature and scope of the work, draft agreement terms, prepare proposals and agreements, and propose timelines and prices."
// Ours, printed from the slots below, name: "Draft the agreement on the work, dates and price of a possible sale"
// Ours, printed from the slots below, definition: "Draft the agreement on the work, dates and price of a possible sale, so that each side knows what it promised about the work, dates and price of a possible sale, and can hold the other to it. Who is bound is stated by the opportunity record. What each side must do is stated by the interaction record and the product record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by nothing, because no record holds the dates of a deal until it is quoted. Whether it is kept is seen from nothing, because a draft binds no one yet, so there is nothing to keep. What follows when it is not kept is stated by nothing, because a draft binds no one yet, so nothing follows. It starts when the relationship record is written. It reads the opportunity, stakeholder profile and product records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The marketing and sales agent performs it. It writes the interaction record."
export const e3_5_1_8_2: Element = {
  id: "3.5.1.8.2", level: 5, parent: E3_5_1_8,
  pcf_id: 10191,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Opportunity, words: "the work, dates and price of a possible sale" }, {
    parties: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    promises: proposed([{ record: Interaction }, { record: Product }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ none: "no record holds the dates of a deal until it is quoted" }, TEMPLATE_DRAFT),
    kept: proposed({ none: "a draft binds no one yet, so there is nothing to keep" }, TEMPLATE_DRAFT),
    broken: proposed({ none: "a draft binds no one yet, so nothing follows" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20012, name: "Manage customer meetings/workshops"
// APQC PCF 8.0, element 20012, definition: "Arranging and leading meetings, seminars, workshops and training events with customers to educate them about current offerings, best practices and technological advances to provide more value to customers and to increase their attrition and loyalty."
// Ours, printed from the slots below, name: "Hold each event for showing customers how to get more from the products"
// Ours, printed from the slots below, definition: "Hold each event for showing customers how to get more from the products, so that the people showing customers how to get more from the products needs settle in one sitting what they could not settle apart. What it is for is stated by the opportunity record and the product record. Who must be there is stated by the relationship record. When and where is stated by the meeting record and the interaction record. What is gone through is stated by the meeting record. What came out of it is stated by the interaction record. It starts when the relationship record is written. It reads the opportunity, relationship and product records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the interaction record."
export const e3_5_1_8_3: Element = {
  id: "3.5.1.8.3", level: 5, parent: E3_5_1_8,
  pcf_id: 20012,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Interaction, words: "showing customers how to get more from the products" }, {
    purpose: proposed([{ record: Opportunity }, { record: Product }], TEMPLATE_DRAFT),
    people: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    when: proposed([{ record: Meeting }, { record: Interaction }], TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_5_1_8 },
    { ref: ContactingAPartyIsAPersonsActControl, source: E3_5_1_8 },
    { ref: NoContactDetailsInAnyRecordControl, source: E3_5_1_8 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10192, name: "Close the sale"
// APQC PCF 8.0, element 10192, definition: "Formalizing a sale by reaching an agreement on the terms of the deal. Negotiate on the price and reach a consensus on the terms and conditions."
// Ours, printed from the slots below, name: "Reach the agreement on the final price and terms of a sale"
// Ours, printed from the slots below, definition: "Reach the agreement on the final price and terms of a sale, so that each side knows what it promised about the final price and terms of a sale, and can hold the other to it. Who is bound is stated by the opportunity record and the relationship record. What each side must do is stated by the interaction record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the customer contract record. Whether it is kept is seen from the sales order record and the obligation record. What follows when it is not kept is stated by the customer contract record. It starts when the relationship record is written. It reads the opportunity and relationship records. It is held to the rule that contacting a party is a person's act. The founder performs it. It writes the interaction record."
export const e3_5_1_8_4: Element = {
  id: "3.5.1.8.4", level: 5, parent: E3_5_1_8,
  pcf_id: 10192,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("reach", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: Opportunity, words: "the final price and terms of a sale" }, {
    parties: proposed([{ record: Opportunity }, { record: Relationship }], TEMPLATE_DRAFT),
    promises: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
    kept: proposed([{ record: SalesOrder }, { record: Obligation }], TEMPLATE_DRAFT),
    broken: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ContactingAPartyIsAPersonsActControl, source: E3_5_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10193, name: "Record outcome of sales process"
// APQC PCF 8.0, element 10193, definition: "Completing all the paperwork associated with the sale of its products/services. Exchange any pertinent legal/financial information required for completing the sale, signing of a contract/work-order, and issuing copies of bills/invoices."
// Ours, printed from the slots below, name: "Record the information about how each sale ended and why"
// Ours, printed from the slots below, definition: "Record the information about how each sale ended and why, so that anyone who may see it can rely on what is on record about how each sale ended and why. What it says is stated by the opportunity record. Where it comes from is stated by the interaction record. What it is used for is stated by pipeline, which activity 3.5.1.6 computes and sales forecast, which activity 3.4.1.3 computes. That it is right is shown by the interaction record and the opportunity record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the interaction record is written. It reads the opportunity and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the opportunity record."
export const e3_5_1_8_5: Element = {
  id: "3.5.1.8.5", level: 5, parent: E3_5_1_8,
  pcf_id: 10193,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Opportunity, words: "how each sale ended and why" }, {
    holds: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    source: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    used_for: proposed([{ computed: PipelineComputation, from: E3_5_1_6 }, { computed: SalesForecastComputation, from: E3_4_1_3 }], TEMPLATE_DRAFT),
    correct: proposed([{ record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
