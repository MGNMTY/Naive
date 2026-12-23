// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_2, E3_2_4, E3_2_4_5, E3_2_4_7, E3_2_5_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CapabilityTemplate, CustomerExperience, DecisionTemplate, DesignTemplate, GoalTemplate, PlanTemplate, PolicyTemplate, ProcessTemplate, RequirementTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { CustomerJourney } from "../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { SitePresence } from "../../../records/types/site-presence.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChannelPerformanceComputation = owed("channel-performance", "computation", "a computation with no module yet");
const MarketingMatrixControl = owed("marketing-matrix", "control", "a rule the function views name, with no module yet", "marketing matrix");
const ExecutionRoadmapDocument = owed("execution-roadmap", "document-kind", "a document kind with no module yet", "execution roadmap");
const ChannelPerformance = owed("channel-performance", "record-type", "a derived record type with no module yet");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const ChannelCapabilityRequest = owed("channel-capability", "request", "a request kind with no module yet", "channel capability");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ChannelPerformanceCrossedLine = owed("channel-performance-crossed-line", "trigger", "an event with no module yet", "a channel's performance crosses a line");
const SegmentBecamePrimary = owed("segment-became-primary", "trigger", "an event with no module yet", "a segment becomes primary");

// APQC PCF 8.0, element 20000, name: "Define and manage channel strategy"
// APQC PCF 8.0, element 20000, definition: "Establishing all the activities needed to identify the appropriate channels to market to different customer segments as defined in Determine target segments [10117]. This involves finding channel partners, ensuring that the channels align with organizational strategy for each segment, and the final channel selection process."
// Ours, printed from the slots below, name: "Define and manage the strategy for the channels that reach customers"
// Ours, printed from the slots below, definition: "Define and manage the strategy for the channels that reach customers, so that the separate choices about the channels that reach customers pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by nothing, because no record says what keeps the business from reaching a customer group today. The approach chosen is stated by the channel record. What it chooses not to do is stated by the channel record. Why it should work is stated by the channel record and the stakeholder profile record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the segment, stakeholder profile, customer experience strategy, constraints, budget, connection, marketing message and channel performance records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel, customer journey and marketing sitemap records. It raises a channel capability request. It compiles execution roadmap."
export const e3_2_4: Element = {
  id: "3.2.4", level: 3, parent: E3_2,
  pcf_id: 20000,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("define and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "the channels that reach customers" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what keeps the business from reaching a customer group today" }, TEMPLATE_DRAFT),
    approach: proposed({ record: Channel }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Channel }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CustomerJourney, type: "stored", place: "inside" },
    { record: MarketingSitemap, type: "stored", place: "inside" },
    { record: ExecutionRoadmapDocument, type: "compiled", place: "inside" },
    { record: ChannelCapabilityRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: MarketingMatrixControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentBecamePrimary },
    { kind: "event", ref: ChannelPerformanceCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify the appropriate channels to market to different customer segments as defined in Determine target segments", DEFINITION_CUE, 0.77, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20001, name: "Determine channels to be supported"
// APQC PCF 8.0, element 20001, definition: "Deciding which distributors, wholesalers and retailers the company will use to promote its offerings and to distribute its products and services to the target market. Narrowing down which intermediaries the company will use will affect retail prices of individual products, and should therefore be included in the pricing analysis."
// Ours, printed from the slots below, name: "Make the decision about which channels to support"
// Ours, printed from the slots below, definition: "Make the decision about which channels to support, so that the choice about which channels to support is made once, by the one who may make it, for reasons that can be read later. The question is stated by the channel record. What could be chosen is stated by the channel record. The options are judged by the constraints record and the budget record. What is known about each option is stated by the segment record and the stakeholder profile record. Who may decide is stated by the decision rights record. What follows from it is stated by the channel record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the segment, stakeholder profile, constraints and budget records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_1: Element = {
  id: "3.2.4.1", level: 4, parent: E3_2_4,
  pcf_id: 20001,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Channel, words: "which channels to support" }, {
    question: proposed({ record: Channel }, TEMPLATE_DRAFT),
    options: proposed({ record: Channel }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Segment }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to promote its offerings and to distribute its products and services to the target market", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20002, name: "Establish channel objectives"
// APQC PCF 8.0, element 20002, definition: "Identifying the role that each chosen marketing channels plays in the larger distribution network with respect to the organizational marketing strategy. Determine intermediary costs for shipping, handling, transporting, warehousing, insurance and marketing that incur and accumulate in the distribution channel."
// Ours, printed from the slots below, name: "Set each goal for a channel"
// Ours, printed from the slots below, definition: "Set each goal for a channel, so that everyone working on a channel can tell what is meant to become true, and whether it has. What is true once it is met is stated by the channel record. The figure that shows it is stated by the channel record. The date it is meant for is stated by nothing, because a channel has no date by which its aim must be met. Who answers for it is stated by the channel record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel and channel performance records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_2: Element = {
  id: "3.2.4.2", level: 4, parent: E3_2_4,
  pcf_id: 20002,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Channel, words: "a channel" }, {
    true_when: proposed({ record: Channel }, TEMPLATE_DRAFT),
    measure: proposed({ record: Channel }, TEMPLATE_DRAFT),
    due: proposed({ none: "a channel has no date by which its aim must be met" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Channel }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10127, name: "Determine channel role and fit with target segments"
// APQC PCF 8.0, element 10127, definition: "Analyze the various channels for their relevance to the targeted segments. Identify the channel that can effectively market to the targeted customers in regard to the drives, desires, and characteristics of these populations, their uptake, extent of engagement, frequency of use, and effectiveness in communicating."
// Ours, printed from the slots below, name: "Carry out the assessment of a channel's fit with a target group"
// Ours, printed from the slots below, definition: "Carry out the assessment of a channel's fit with a target group, so that whether a channel's fit with a target group is good enough is known from evidence, and something is done about it. What is looked at is stated by the channel record. It is held against the segment record and the stakeholder profile record. The evidence is stated by the channel record. What was found is stated by the channel record. Who judges is stated by the decision rights record. What is done about it is stated by the channel record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel, segment and stakeholder profile records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_3: Element = {
  id: "3.2.4.3", level: 4, parent: E3_2_4,
  pcf_id: 10127,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Channel, words: "a channel's fit with a target group" }, {
    of: proposed({ record: Channel }, TEMPLATE_DRAFT),
    against: proposed([{ record: Segment }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Channel }, TEMPLATE_DRAFT),
    found: proposed({ record: Channel }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10128, name: "Select channels for target segments"
// APQC PCF 8.0, element 10128, definition: "Choose the most pertinent marketing channel for the targeted segments (based on Determine channel fit with target segments [10127])."
// Ours, printed from the slots below, name: "Make the decision about which channel serves which target group"
// Ours, printed from the slots below, definition: "Make the decision about which channel serves which target group, so that the choice about which channel serves which target group is made once, by the one who may make it, for reasons that can be read later. The question is stated by the channel record. What could be chosen is stated by the channel record. The options are judged by the segment record and the budget record. What is known about each option is stated by the channel record. Who may decide is stated by the decision rights record. What follows from it is stated by the customer journey record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel, segment and budget records. It is held to the publication policy and marketing matrix records. The founder performs it. It writes the channel record."
export const e3_2_4_4: Element = {
  id: "3.2.4.4", level: 4, parent: E3_2_4,
  pcf_id: 10128,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Channel, words: "which channel serves which target group" }, {
    question: proposed({ record: Channel }, TEMPLATE_DRAFT),
    options: proposed({ record: Channel }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Segment }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Channel }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20003, name: "Identify required channel capabilities"
// APQC PCF 8.0, element 20003, definition: "Determining the maximum output rate required from a distribution channel to optimally market and deliver the products and services the company offers or would like to offer. Ideally, a channel should be able to adapt to a certain degree of variability in the demand for the offerings, and able scale up if needed."
// Ours, printed from the slots below, name: "Identify the capability for running a channel"
// Ours, printed from the slots below, definition: "Identify the capability for running a channel, so that the business can do what running a channel asks of it when it is needed. What it lets the business do is stated by the channel record. How well it can do it today is stated by the connection record. How well it needs to is stated by a channel capability request that activity 3.2.4.5 raises. It rests on the connection record. What the shortfall costs is stated by nothing, because no record says what is lost when a channel cannot carry the demand. Who answers for it is stated by the channel record. It starts when the channel record is written. It reads the channel and connection records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It raises a channel capability request."
export const e3_2_4_5: Element = {
  id: "3.2.4.5", level: 4, parent: E3_2_4,
  pcf_id: 20003,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: Channel, words: "running a channel" }, {
    does: proposed({ record: Channel }, TEMPLATE_DRAFT),
    level: proposed({ record: Connection }, TEMPLATE_DRAFT),
    needed: proposed({ request: ChannelCapabilityRequest, raised_by: E3_2_4_5 }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: Connection }, TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what is lost when a channel cannot carry the demand" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ChannelCapabilityRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10126, name: "Evaluate channel attributes and potential partners"
// APQC PCF 8.0, element 10126, definition: "Assessing the attributes of all marketing channels, and evaluating the key partners in those channels. Closely examine the various characteristics of all available marketing channels such as the cost of using them, durability of impact, applicability to the organization's products/services, turn-around time, involvement of middlemen, and conversion rate. Analyze key partners in the marketing channels including those who have been associated with the organization; evaluate their capabilities, the scale and scope of their operations, quality of support provided, etc."
// Ours, printed from the slots below, name: "Carry out the assessment of each available channel"
// Ours, printed from the slots below, definition: "Carry out the assessment of each available channel, so that whether each available channel is good enough is known from evidence, and something is done about it. What is looked at is stated by the channel record. It is held against the segment record and the budget record. The evidence is stated by channel performance, which activity 3.2.5.2 computes. What was found is stated by the channel record. Who judges is stated by the decision rights record. What is done about it is stated by the channel record. Its other object is the assessment of each partner who could run a channel, so that whether each partner who could run a channel is good enough is known from evidence, and something is done about it. What is looked at is stated by the partner record and the channel record. It is held against nothing, because no record says what a channel partner must be able to do. The evidence is stated by the partner record. What was found is stated by the channel record. Who judges is stated by nothing, because no record names who judges a partner before one is chosen. What is done about it is stated by the channel record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel and channel performance records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_4_6: Element = {
  id: "3.2.4.6", level: 4, parent: E3_2_4,
  pcf_id: 10126,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Channel, words: "each available channel" }, {
    of: proposed({ record: Channel }, TEMPLATE_DRAFT),
    against: proposed([{ record: Segment }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    found: proposed({ record: Channel }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AssessmentTemplate, { of: Partner, words: "each partner who could run a channel" }, {
      of: proposed([{ record: Partner }, { record: Channel }], TEMPLATE_DRAFT),
      against: proposed({ none: "no record says what a channel partner must be able to do" }, TEMPLATE_DRAFT),
      evidence: proposed({ record: Partner }, TEMPLATE_DRAFT),
      found: proposed({ record: Channel }, TEMPLATE_DRAFT),
      by: proposed({ none: "no record names who judges a partner before one is chosen" }, TEMPLATE_DRAFT),
      next: proposed({ record: Channel }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20004, name: "Orchestrate seamless customer experience across supported channels"
// APQC PCF 8.0, element 20004, definition: "Coordinating marketing and distribution efforts across different channels that integrate well with each other, are in conformance with company values, visual identity and branding, and offer uniform customer service experience that drives customer loyalty and repeat business."
// Ours, printed from the slots below, name: "Shape the customer experience of customers who move between channels"
// Ours, printed from the slots below, definition: "Shape the customer experience of customers who move between channels, so that customers who move between channels find dealing with the business easy, and come back. The one it belongs to is stated by the customer journey record. What they go through is stated by the customer journey record. How it goes for them is seen from the customer journey record. Where it fails them is stated by the customer journey record. What the business does behind each stage is stated by the customer journey record and the channel record. It starts when the channel record is written. It reads the channel, segment, stakeholder profile and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7: Element = {
  id: "3.2.4.7", level: 4, parent: E3_2_4,
  pcf_id: 20004,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("shape", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerExperience, { of: CustomerJourney, words: "customers who move between channels" }, {
    who: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    feels: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    behind: proposed([{ record: CustomerJourney }, { record: Channel }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16590, name: "Define omni-channel strategy"
// APQC PCF 8.0, element 16590, definition: "Devising a strategy to market company's products or services seamlessly through all or most channels that are in widespread use among the target market. This may mean cross-channel access to customer preferences and purchasing history to accept returned merchandise, provide refunds, resolve payment issues or to provide technical support."
// Ours, printed from the slots below, name: "Define the strategy for selling through all channels as one"
// Ours, printed from the slots below, definition: "Define the strategy for selling through all channels as one, so that the separate choices about selling through all channels as one pull the same way. The goal it serves is stated by the customer experience strategy record. What stands in the way is stated by the customer journey record. The approach chosen is stated by the customer journey record. What it chooses not to do is stated by nothing, because a customer journey does not say what the business leaves out. Why it should work is stated by the stakeholder profile record. Whether it works is seen from the customer journey record. It is settled, and changed, only by the decision rights record. It starts when the channel record is written. It reads the channel, segment, stakeholder profile and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7_1: Element = {
  id: "3.2.4.7.1", level: 5, parent: E3_2_4_7,
  pcf_id: 16590,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CustomerJourney, words: "selling through all channels as one" }, {
    end: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    approach: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "a customer journey does not say what the business leaves out" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    progress: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16591, name: "Define omni-channel requirements"
// APQC PCF 8.0, element 16591, definition: "Identifying necessary preconditions that a channel should fulfill in order to be included as one of the adopted channels, such as required throughput capacities, service capabilities, competitive pricing, and alignment with organizational marketing strategies."
// Ours, printed from the slots below, name: "Define each requirement of a channel that joins the shared customer journey"
// Ours, printed from the slots below, definition: "Define each requirement of a channel that joins the shared customer journey, so that whoever makes a channel that joins the shared customer journey, and whoever checks it, mean the same thing by done. What must hold is stated by the customer journey record. Where it comes from is stated by the customer experience strategy record. What must meet it is stated by the channel record. By when it must hold is stated by nothing, because no record says by when a channel must be ready to join. That it holds is shown by the customer journey record. It is changed or dropped only by the decision rights record. It starts when the channel record is written. It reads the customer journey, channel and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7_2: Element = {
  id: "3.2.4.7.2", level: 5, parent: E3_2_4_7,
  pcf_id: 16591,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.67), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Channel, words: "a channel that joins the shared customer journey" }, {
    must_hold: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Channel }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record says by when a channel must be ready to join" }, TEMPLATE_DRAFT),
    check: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Channel, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16592, name: "Develop omni-channel policies and procedures"
// APQC PCF 8.0, element 16592, definition: "Determining the detailed policies and procedures that each of the channels needs to follow in order to conform to the organizational marketing strategy and to provide seamless customer service experience."
// Ours, printed from the slots below, name: "Develop the policy on serving one customer across several channels"
// Ours, printed from the slots below, definition: "Develop the policy on serving one customer across several channels, so that every case of serving one customer across several channels is decided the same way, without asking each time. The rules are stated by nothing, because a customer journey has stages and no field for the rules a channel keeps. Whom and what they bind is stated by the customer journey record and the channel record. The figures it fixes are stated by nothing, because no record fixes a figure such as how long a return may take. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the customer journey record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because a customer journey has no date on which its rules are read again. Its other object is the process for handing a customer from one channel to the next, so that handing a customer from one channel to the next comes out the same way each time, whoever does the work. What starts it is stated by the customer journey record. What it takes in is stated by the customer journey record and the channel record. The steps are stated by the customer journey record. The rules it is held to are stated by the customer experience strategy record. What comes out is stated by the customer journey record. Whether it goes right is seen from the customer journey record. Who answers for it is stated by the customer journey record. It starts when the channel record is written. It reads the customer journey, channel and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7_3: Element = {
  id: "3.2.4.7.3", level: 5, parent: E3_2_4_7,
  pcf_id: 16592,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: CustomerJourney, words: "serving one customer across several channels" }, {
    rules: proposed({ none: "a customer journey has stages and no field for the rules a channel keeps" }, TEMPLATE_DRAFT),
    binds: proposed([{ record: CustomerJourney }, { record: Channel }], TEMPLATE_DRAFT),
    limits: proposed({ none: "no record fixes a figure such as how long a return may take" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "a customer journey has no date on which its rules are read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: CustomerJourney, words: "handing a customer from one channel to the next" }, {
      start: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      uses: proposed([{ record: CustomerJourney }, { record: Channel }], TEMPLATE_DRAFT),
      steps: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      rules: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
      result: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      watched: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      owner: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Channel, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20005, name: "Develop and manage execution roadmap"
// APQC PCF 8.0, element 20005, definition: "Determining the actions that need to be taken for successful multichannel marketing, the ordering, timing and dependencies of the steps, and the governance mechanism for reviewing and changing the protocol, if needed."
// Ours, printed from the slots below, name: "Draw up and keep the plan for putting the chosen channels to work"
// Ours, printed from the slots below, definition: "Draw up and keep the plan for putting the chosen channels to work, so that those who work on putting the chosen channels to work reach one result by a date, and each knows their part. The result it is meant to reach is stated by the channel record. The work that gets there is stated by the execution roadmap record. Who does each part is stated by the channel record. By when each part is done is stated by nothing, because a channel has no start date and the roadmap reads only channels. The money and hours it may use are stated by the channel record and the budget record. What it takes for granted is stated by nothing, because no record says what the rollout of the channels takes for granted. Whether it is on course is seen from the channel record. It is approved only by the decision rights record. It starts when the channel record is written. It reads the channel record. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It compiles execution roadmap."
export const e3_2_4_8: Element = {
  id: "3.2.4.8", level: 4, parent: E3_2_4,
  pcf_id: 20005,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("draw up and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Channel, words: "putting the chosen channels to work" }, {
    result: proposed({ record: Channel }, TEMPLATE_DRAFT),
    work: proposed({ record: ExecutionRoadmapDocument }, TEMPLATE_DRAFT),
    who: proposed({ record: Channel }, TEMPLATE_DRAFT),
    dates: proposed({ none: "a channel has no start date and the roadmap reads only channels" }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Channel }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the rollout of the channels takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: Channel }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExecutionRoadmapDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Channel, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to be taken for successful multichannel marketing", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11458, name: "Define and manage channel/store format strategy"
// APQC PCF 8.0, element 11458, definition: "Establishing and overseeing the strategic role, structure, and positioning of marketing channels and customer engagement formats, including how they are used to reach target audiences, deliver brand experiences, and support overall marketing objectives."
// Ours, printed from the slots below, name: "Define and manage the design of the business's own website and shops"
// Ours, printed from the slots below, definition: "Define and manage the design of the business's own website and shops, so that whoever makes the business's own website and shops knows what to make, and it does what it is for once made. What it must do is stated by the customer journey record. Its parts, and how they fit, are stated by the marketing sitemap record. How it behaves in use is stated by the customer journey record. What it must stay within is stated by the publication policy record. Why this was chosen is stated by the marketing sitemap record and the stakeholder profile record. That it works is shown by the site presence record. It is approved only by the decision rights record. It starts when the customer journey record is written. It reads the customer journey, segment, stakeholder profile and marketing message records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the marketing sitemap record."
export const e3_2_4_9: Element = {
  id: "3.2.4.9", level: 4, parent: E3_2_4,
  pcf_id: 11458,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("define and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: MarketingSitemap, words: "the business's own website and shops" }, {
    does: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    made_of: proposed({ record: MarketingSitemap }, TEMPLATE_DRAFT),
    behaves: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    limits: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    why: proposed([{ record: MarketingSitemap }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    shown_by: proposed({ record: SitePresence }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingSitemap, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Segment, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_4 },
    { ref: MarketingMatrixControl, source: E3_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reach target audiences", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
