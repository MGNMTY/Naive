// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_1, E3_1_1, E3_1_1_1, E3_1_1_2, E3_1_2, E3_2_1, E3_2_2, E3_2_3, E3_2_6, E3_3_3 } from "./handles.ts";
import { E2_1_1, E2_2_2, E2_2_3, E2_3_1 } from "../../products/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { MarketShareComputation } from "../../metamodel/owed-computations.ts";
import { ConsentLimitsControl } from "../../metamodel/owed-controls.ts";
import { MarketShare, StakeholderProfile } from "../../metamodel/owed-records.ts";
import { AddCompetitorRequest } from "../../metamodel/owed-requests.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { CustomerStakeholderProfileApproved, StudyReviewDue } from "../../metamodel/owed-triggers.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { MarketAnatomy } from "../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 10106, name: "Perform customer and market intelligence analysis"
// APQC PCF 8.0, element 10106, definition: "Gathering intelligence on the market and customers. Closely examine the inherent attributes and collective behavior of the various market and customer segments. Track trends in the market. Determine what drives the customers to make purchasing decisions in order to identify opportunities in the market."
export const e3_1_1: Element = {
  id: "3.1.1", level: 3, parent: E3_1,
  pcf_id: 10106,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.41), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: proposed("identify opportunities in the market", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: proposed([{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_8,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_2,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_3_3,"kind":"input"}], PAIRWISE_ARROWS, 1),
};

// APQC PCF 8.0, element 10108, name: "Conduct customer and market research"
// APQC PCF 8.0, element 10108, definition: "Carrying out research studies to understand the behavior of customers and the realities of the market. Undertake research to understand the market conditions as well as the characteristics, drives, and desires of prospective customers. Gather highly contextualized intelligence through primary and secondary research methods, with the objective of gaining insights over how to best seize a market opportunity. Consider assistance from professional research services."
export const e3_1_1_1: Element = {
  id: "3.1.1.1", level: 4, parent: E3_1_1,
  pcf_id: 10108,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to understand the behavior of customers and the realities of the market", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10114, name: "Understand consumer needs and historical behaviors"
// APQC PCF 8.0, element 10114, definition: "Identifying the factors that drive the targeted market segment. Model customer purchasing patterns and forecast their future purchasing behavior."
export const e3_1_1_1_1: Element = {
  id: "3.1.1.1.1", level: 5, parent: E3_1_1_1,
  pcf_id: 10114,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.49), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E3_1_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21424, name: "Predict customer purchasing behavior"
// APQC PCF 8.0, element 21424, definition: "Using customer segmentation tools to examine past customer behavior to predict future purchasing patterns."
export const e3_1_1_1_2: Element = {
  id: "3.1.1.1.2", level: 5, parent: E3_1_1_1,
  pcf_id: 21424,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.51), content: proposed("predict", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketStudy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentLimitsControl, source: E3_1_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10109, name: "Identify market segments"
// APQC PCF 8.0, element 10109, definition: "Identifying a section of the customer population to target for marketing products/services. Create segments within the customer population for targeted marketing campaigns, which increase the efficacy of marketing outlay. Determine the right customer segments, craft effective marketing messages, and efficiently communicate them. Determine the optimal pricing mix. Consider assistance from professional services for market segmentation studies, with coordination and oversight from the marketing/sales functions."
export const e3_1_1_2: Element = {
  id: "3.1.1.2", level: 4, parent: E3_1_1,
  pcf_id: 10109,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to target for marketing products / services", DEFINITION_CUE, 0.92),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10115, name: "Determine market share gain/loss"
// APQC PCF 8.0, element 10115, definition: "Determining the increase or decrease of the company's sales volume in the targeted markets. Conduct an analysis to determine the factors and underlying causes that affect the changes in the demand for products or services offered. Consider changes in offerings or in the business strategy to regain or increase the market share."
export const e3_1_1_2_1: Element = {
  id: "3.1.1.2.1", level: 5, parent: E3_1_1_2,
  pcf_id: 10115,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketShare, type: "computed", place: "inside", by: MarketShareComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SalesOrder, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to regain or increase the market share", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10110, name: "Analyze market and industry trends"
// APQC PCF 8.0, element 10110, definition: "Examining large-scale shifts and trends, with relevance to the organization's products/services. Vet the industrial and larger market landscape to identify broad-based movements that could have a direct or tangential impact on the uptake of the organization's products/services. Examine, among other things, the market capitalization of similar products, the profitability of organizations offering competing products/services, the stock price of key vendors/suppliers in the organizational value-chain, the rate and scale of innovation activity in the organization's product/service category, the price and availability of raw materials, and the shelf-life of similar products/services. Conduct primary and secondary research and consider enlisting professional services."
export const e3_1_1_3: Element = {
  id: "3.1.1.3", level: 4, parent: E3_1_1,
  pcf_id: 10110,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketAnatomy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: MarketStudy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify broad - based movements that could have a direct or tangential impact on the uptake of the organization 's products / services", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10111, name: "Analyze competing organizations, competitive/substitute products/services"
// APQC PCF 8.0, element 10111, definition: "Examining the strengths and weaknesses of competing organizations. Assess competing organizations for offerings, product strategy, marketing and delivery channels, etc. Analyze the usability experience, durability, USP, and other key attributes of competing and substitute products. Gather competitive intelligence and consider enlisting professional services."
export const e3_1_1_4: Element = {
  id: "3.1.1.4", level: 4, parent: E3_1_1,
  pcf_id: 10111,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10112, name: "Evaluate existing products/services"
// APQC PCF 8.0, element 10112, definition: "Examining the brands owned and products offered in the market. Determine the relative position of the existing products/brands in the marketplace."
export const e3_1_1_5: Element = {
  id: "3.1.1.5", level: 4, parent: E3_1_1,
  pcf_id: 10112,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10113, name: "Assess internal and external business environment"
// APQC PCF 8.0, element 10113, definition: "Understanding the culture and environment in which you're operating. Analyze how internal decision-making, thought processes, financial circumstances, and more affect the ability to bring new products to market. Survey or analyze the market into which the products would be introduced."
export const e3_1_1_6: Element = {
  id: "3.1.1.6", level: 4, parent: E3_1_1,
  pcf_id: 10113,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: MarketAnatomy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IndustryAnatomy, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
