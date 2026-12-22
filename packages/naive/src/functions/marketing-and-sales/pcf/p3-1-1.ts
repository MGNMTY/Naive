// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_1, E3_1_1, E3_1_1_1, E3_1_1_2, E3_1_1_2_1, E3_1_2, E3_2_1, E3_2_2, E3_2_3, E3_2_6, E3_3_3 } from "./handles.ts";
import { E2_1_1, E2_2_2, E2_2_3, E2_3_1 } from "../../products/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BusinessEnvironment, ClassificationTemplate, CompetitorTemplate, ForecastTemplate, InformationTemplate, KnowledgeTemplate, MetricTemplate, NeedTemplate } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { MarketAnatomy } from "../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MarketShareComputation = owed("market-share", "computation", "a computation with no module yet");
const ConsentLimitsControl = owed("consent-limits", "control", "a rule the function views name, with no module yet", "consent rule");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const MarketShare = owed("market-share", "record-type", "a derived record type with no module yet");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const AddCompetitorRequest = owed("add-competitor", "request", "a request kind with no module yet", "add competitor");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CustomerStakeholderProfileApproved = owed("customer-stakeholder-profile-approved", "trigger", "an event with no module yet", "the customer stakeholder profile is approved");
const StudyReviewDue = owed("study-review-due", "trigger", "a schedule with no module yet", "a study's review date falls due");

// APQC PCF 8.0, element 10106, name: "Perform customer and market intelligence analysis"
// APQC PCF 8.0, element 10106, definition: "Gathering intelligence on the market and customers. Closely examine the inherent attributes and collective behavior of the various market and customer segments. Track trends in the market. Determine what drives the customers to make purchasing decisions in order to identify opportunities in the market."
// Ours, printed from the slots below, name: "Gather and analyze the information about the customers, competitors and trends in each market"
// Ours, printed from the slots below, definition: "Gather and analyze the information about the customers, competitors and trends in each market, so that anyone who may see it can rely on what is on record about the customers, competitors and trends in each market. What it says is stated by the market anatomy record, the market study record and the segment record. Where it comes from is stated by the market study record. What it is used for is stated by the market study record and the marketing plan record. That it is right is shown by the market study record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the stakeholder profile, market analysis, industry anatomy, competitor, product, validation interview and sales order records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It writes the market anatomy, market study and segment records. It raises a request to add competitor. It computes market share."
export const e3_1_1: Element = {
  id: "3.1.1", level: 3, parent: E3_1,
  pcf_id: 10106,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.41), content: proposed("gather and analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: MarketAnatomy, words: "the customers, competitors and trends in each market" }, {
    holds: proposed([{ record: MarketAnatomy }, { record: MarketStudy }, { record: Segment }], TEMPLATE_DRAFT),
    source: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: MarketStudy }, { record: MarketingPlan }], TEMPLATE_DRAFT),
    correct: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketAnatomy, type: "stored", place: "inside" },
    { record: MarketStudy, type: "stored", place: "inside" },
    { record: Segment, type: "stored", place: "inside" },
    { record: MarketShare, type: "computed", place: "inside", by: MarketShareComputation },
    { record: AddCompetitorRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentLimitsControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomerStakeholderProfileApproved },
    { kind: "schedule", ref: StudyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("identify opportunities in the market", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: proposed([{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_2,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_3_3,"kind":"input"}], PAIRWISE_ARROWS, 1),
};

// APQC PCF 8.0, element 10108, name: "Conduct customer and market research"
// APQC PCF 8.0, element 10108, definition: "Carrying out research studies to understand the behavior of customers and the realities of the market. Undertake research to understand the market conditions as well as the characteristics, drives, and desires of prospective customers. Gather highly contextualized intelligence through primary and secondary research methods, with the objective of gaining insights over how to best seize a market opportunity. Consider assistance from professional research services."
// Ours, printed from the slots below, name: "Gather the knowledge about customers and what drives them to buy"
// Ours, printed from the slots below, definition: "Gather the knowledge about customers and what drives them to buy, so that what was learned about customers and what drives them to buy is used by those who were not there. What was learned is stated by the market study record. That it is so is shown by the market study record and the validation interview record. When it applies is stated by the market study record. Who knows it is stated by nothing, because a market study does not name who carried it out. Others find it through the market study record and the segment record. When it stops being true is stated by nothing, because a market study has no date on which its findings stop counting. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the stakeholder profile, market analysis, validation interview and sales order records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_1_1: Element = {
  id: "3.1.1.1", level: 4, parent: E3_1_1,
  pcf_id: 10108,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: MarketStudy, words: "customers and what drives them to buy" }, {
    learned: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: MarketStudy }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    applies: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    holder: proposed({ none: "a market study does not name who carried it out" }, TEMPLATE_DRAFT),
    reached: proposed([{ record: MarketStudy }, { record: Segment }], TEMPLATE_DRAFT),
    stale_when: proposed({ none: "a market study has no date on which its findings stop counting" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_1_1 },
    { ref: ConsentLimitsControl, source: E3_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand the behavior of customers and the realities of the market", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10114, name: "Understand consumer needs and historical behaviors"
// APQC PCF 8.0, element 10114, definition: "Identifying the factors that drive the targeted market segment. Model customer purchasing patterns and forecast their future purchasing behavior."
// Ours, printed from the slots below, name: "Understand each need of the customers in a chosen group"
// Ours, printed from the slots below, definition: "Understand each need of the customers in a chosen group, so that the business can tell which needs of the customers in a chosen group are worth meeting, and when one has been met. Who has it is stated by the stakeholder profile record. What is lacking is stated by the validation interview record. Whether it is needed or wanted is stated by nothing, because no record says whether a customer needs a thing or only wants it. How often it is felt, and what it costs, is stated by the validation problem record. How it is met today is stated by the validation interview record. That it is real is shown by the validation interview record and the market study record. What would count as met is stated by nothing, because no record says what a customer would count as the need being met. Its other object is the knowledge about what customers have bought so far, so that what was learned about what customers have bought so far is used by those who were not there. What was learned is stated by the market study record. That it is so is shown by the sales order record. When it applies is stated by the market study record. Who knows it is stated by nothing, because a market study does not name who carried it out. Others find it through the market study record. When it stops being true is stated by nothing, because a market study has no date on which its findings stop counting. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the stakeholder profile, validation interview and sales order records. It is held to the consent rule record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_1_1_1: Element = {
  id: "3.1.1.1.1", level: 5, parent: E3_1_1_1,
  pcf_id: 10114,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.49), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: StakeholderProfile, words: "the customers in a chosen group" }, {
    who: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    lack: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether a customer needs a thing or only wants it" }, TEMPLATE_DRAFT),
    weight: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    met_today: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: MarketStudy }], TEMPLATE_DRAFT),
    met_when: proposed({ none: "no record says what a customer would count as the need being met" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(KnowledgeTemplate, { of: SalesOrder, words: "what customers have bought so far" }, {
      learned: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
      shown_by: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
      applies: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
      holder: proposed({ none: "a market study does not name who carried it out" }, TEMPLATE_DRAFT),
      reached: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
      stale_when: proposed({ none: "a market study has no date on which its findings stop counting" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E3_1_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21424, name: "Predict customer purchasing behavior"
// APQC PCF 8.0, element 21424, definition: "Using customer segmentation tools to examine past customer behavior to predict future purchasing patterns."
// Ours, printed from the slots below, name: "Make the forecast of customer purchases"
// Ours, printed from the slots below, definition: "Make the forecast of customer purchases, so that the business prepares for the customer purchases it is likely to see, and learns how far off it was. What is expected is stated by the market study record. The period it is for is stated by the market study record. It is worked out from the sales order record and the stakeholder profile record. What it takes for granted is stated by the market study record. The certainty is stated by the market study record. How far off it turned out is seen from nothing, because no record compares the purchases predicted with the orders that came. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the market study, stakeholder profile and sales order records. It is held to the consent rule record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_1_1_2: Element = {
  id: "3.1.1.1.2", level: 5, parent: E3_1_1_1,
  pcf_id: 21424,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.51), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: SalesOrder, words: "customer purchases" }, {
    figure: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    horizon: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    basis: proposed([{ record: SalesOrder }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    assumes: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    sure: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    error: proposed({ none: "no record compares the purchases predicted with the orders that came" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketStudy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E3_1_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10109, name: "Identify market segments"
// APQC PCF 8.0, element 10109, definition: "Identifying a section of the customer population to target for marketing products/services. Create segments within the customer population for targeted marketing campaigns, which increase the efficacy of marketing outlay. Determine the right customer segments, craft effective marketing messages, and efficiently communicate them. Determine the optimal pricing mix. Consider assistance from professional services for market segmentation studies, with coordination and oversight from the marketing/sales functions."
// Ours, printed from the slots below, name: "Draw up the classification of buyers"
// Ours, printed from the slots below, definition: "Draw up the classification of buyers, so that two people put the same buyers in the same group. The groups are stated by the segment record. Which group is part of which is stated by the segment record. What puts a thing in a group is stated by the segment record. Who relies on it is stated by the campaign record, the channel record and the price list record. It is changed only by the decision rights record. It starts when the market study record is written. It reads the stakeholder profile, market study, market analysis and sales order records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It writes the segment record. It computes market share."
export const e3_1_1_2: Element = {
  id: "3.1.1.2", level: 4, parent: E3_1_1,
  pcf_id: 10109,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Segment, words: "buyers" }, {
    groups: proposed({ record: Segment }, TEMPLATE_DRAFT),
    order: proposed({ record: Segment }, TEMPLATE_DRAFT),
    test: proposed({ record: Segment }, TEMPLATE_DRAFT),
    used_by: proposed([{ record: Campaign }, { record: Channel }, { record: PriceList }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: MarketShare, type: "computed", place: "inside", by: MarketShareComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to target for marketing products / services", DEFINITION_CUE, 0.92),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10115, name: "Determine market share gain/loss"
// APQC PCF 8.0, element 10115, definition: "Determining the increase or decrease of the company's sales volume in the targeted markets. Conduct an analysis to determine the factors and underlying causes that affect the changes in the demand for products or services offered. Consider changes in offerings or in the business strategy to regain or increase the market share."
// Ours, printed from the slots below, name: "Work out each metric of market share"
// Ours, printed from the slots below, definition: "Work out each metric of market share, so that how market share is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by nothing, because no record states the question the market share figure answers. What is measured is stated by the sales order record and the market analysis record. It is worked out by market share, which task 3.1.1.2.1 computes. The latest reading is market share, which task 3.1.1.2.1 computes. Later readings are compared with nothing, because no record keeps the market share of an earlier period. The target, and the bands around it, are stated by nothing, because no goal or plan sets a target for market share yet. Who answers for it is stated by the segment record. It starts when the market study record is written. It reads the sales order and market analysis records. It is held to the publication policy and consent rule records. The marketing and sales agent performs it. It computes market share."
export const e3_1_1_2_1: Element = {
  id: "3.1.1.2.1", level: 5, parent: E3_1_1_2,
  pcf_id: 10115,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: E3_1_1_2_1, words: "market share" }, {
    question: proposed({ none: "no record states the question the market share figure answers" }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SalesOrder }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: MarketShareComputation, from: E3_1_1_2_1 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: MarketShareComputation, from: E3_1_1_2_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record keeps the market share of an earlier period" }, TEMPLATE_DRAFT),
    target: proposed({ none: "no goal or plan sets a target for market share yet" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketShare, type: "computed", place: "inside", by: MarketShareComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to regain or increase the market share", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10110, name: "Analyze market and industry trends"
// APQC PCF 8.0, element 10110, definition: "Examining large-scale shifts and trends, with relevance to the organization's products/services. Vet the industrial and larger market landscape to identify broad-based movements that could have a direct or tangential impact on the uptake of the organization's products/services. Examine, among other things, the market capitalization of similar products, the profitability of organizations offering competing products/services, the stock price of key vendors/suppliers in the organizational value-chain, the rate and scale of innovation activity in the organization's product/service category, the price and availability of raw materials, and the shelf-life of similar products/services. Conduct primary and secondary research and consider enlisting professional services."
// Ours, printed from the slots below, name: "Analyze the business environment in market and industry trends"
// Ours, printed from the slots below, definition: "Analyze the business environment in market and industry trends, so that the business sees what in market and industry trends can help or hinder its objectives, early enough to act on it. The conditions now are stated by the market anatomy record and the industry anatomy record. Which way each condition moves is stated by the market analysis record and the market study record. What each could do to the business is stated by the market study record. What shows that it is so is stated by the market study record. What the business does about it is stated by the swot record. When it is read again is stated by nothing, because no record says when a trend is looked at again. It starts when the market study record is written. It reads the industry anatomy, market analysis and market study records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market anatomy record."
export const e3_1_1_3: Element = {
  id: "3.1.1.3", level: 4, parent: E3_1_1,
  pcf_id: 10110,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: MarketAnatomy, words: "market and industry trends" }, {
    conditions: proposed([{ record: MarketAnatomy }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    direction: proposed([{ record: MarketAnalysis }, { record: MarketStudy }], TEMPLATE_DRAFT),
    effect: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    answer: proposed({ record: Swot }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when a trend is looked at again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketAnatomy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: MarketStudy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify broad - based movements that could have a direct or tangential impact on the uptake of the organization 's products / services", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10111, name: "Analyze competing organizations, competitive/substitute products/services"
// APQC PCF 8.0, element 10111, definition: "Examining the strengths and weaknesses of competing organizations. Assess competing organizations for offerings, product strategy, marketing and delivery channels, etc. Analyze the usability experience, durability, USP, and other key attributes of competing and substitute products. Gather competitive intelligence and consider enlisting professional services."
// Ours, printed from the slots below, name: "Analyze each competitor of the business's products"
// Ours, printed from the slots below, definition: "Analyze each competitor of the business's products, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the competitor record. What it offers them is stated by the competitor record. What it does and does not do beside the product is stated by the competitor record and the market study record. What it is likely to do next is stated by the competitor record. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the competitor, market analysis and product records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market study record. It raises a request to add competitor."
export const e3_1_1_4: Element = {
  id: "3.1.1.4", level: 4, parent: E3_1_1,
  pcf_id: 10111,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, { of: Product, words: "the business's products" }, {
    customers: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    offering: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    comparison: proposed([{ record: Competitor }, { record: MarketStudy }], TEMPLATE_DRAFT),
    next_move: proposed({ record: Competitor }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MarketStudy, type: "stored", place: "inside" },
    { record: AddCompetitorRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10112, name: "Evaluate existing products/services"
// APQC PCF 8.0, element 10112, definition: "Examining the brands owned and products offered in the market. Determine the relative position of the existing products/brands in the marketplace."
// Ours, printed from the slots below, name: "Carry out the assessment of each product already on sale"
// Ours, printed from the slots below, definition: "Carry out the assessment of each product already on sale, so that whether each product already on sale is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the competitor record. The evidence is stated by the sales order record and the market study record. What was found is stated by the market study record. Who judges is stated by nothing, because no record names who judges a product already on sale. What is done about it is stated by the marketing plan record. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the product, competitor and sales order records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_1_5: Element = {
  id: "3.1.1.5", level: 4, parent: E3_1_1,
  pcf_id: 10112,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "each product already on sale" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SalesOrder }, { record: MarketStudy }], TEMPLATE_DRAFT),
    found: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names who judges a product already on sale" }, TEMPLATE_DRAFT),
    next: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10113, name: "Assess internal and external business environment"
// APQC PCF 8.0, element 10113, definition: "Understanding the culture and environment in which you're operating. Analyze how internal decision-making, thought processes, financial circumstances, and more affect the ability to bring new products to market. Survey or analyze the market into which the products would be introduced."
// Ours, printed from the slots below, name: "Assess the business environment in the business's own workings and a new product's market"
// Ours, printed from the slots below, definition: "Assess the business environment in the business's own workings and a new product's market, so that the business sees what in the business's own workings and a new product's market can help or hinder its objectives, early enough to act on it. The conditions now are stated by the market anatomy record and the swot record. Which way each condition moves is stated by the market analysis record. What each could do to the business is stated by the market study record and the swot record. What shows that it is so is stated by the industry anatomy record and the swot record. What the business does about it is stated by the swot record. When it is read again is stated by nothing, because neither the market description nor the list of strengths and weaknesses has a next reading date. It starts when the customer stakeholder profile is approved or a study's review date falls due. It reads the industry anatomy, market analysis and product records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the market anatomy record."
export const e3_1_1_6: Element = {
  id: "3.1.1.6", level: 4, parent: E3_1_1,
  pcf_id: 10113,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: MarketAnatomy, words: "the business's own workings and a new product's market" }, {
    conditions: proposed([{ record: MarketAnatomy }, { record: Swot }], TEMPLATE_DRAFT),
    direction: proposed({ record: MarketAnalysis }, TEMPLATE_DRAFT),
    effect: proposed([{ record: MarketStudy }, { record: Swot }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: IndustryAnatomy }, { record: Swot }], TEMPLATE_DRAFT),
    answer: proposed({ record: Swot }, TEMPLATE_DRAFT),
    review: proposed({ none: "neither the market description nor the list of strengths and weaknesses has a next reading date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketAnatomy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
