// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_5, E3_5_3 } from "./handles.ts";
import { E13_6_6, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { QuotesValidityTimerMovesItToExpiredControl } from "../../metamodel/owed-controls.ts";
import { IssueQuoteDecision } from "../../metamodel/owed-decisions.ts";
import { ProposalDocument } from "../../metamodel/owed-documents.ts";
import { CustomerContract, Profitability } from "../../metamodel/owed-records.ts";
import { OfferRequirementOrStaffingRequest } from "../../metamodel/owed-requests.ts";
import { Founder, MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { ProposalRequested, QualifiedOpportunityAskedForPrice, QuoteRequested } from "../../metamodel/owed-triggers.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 11779, name: "Develop and manage sales proposals, bids, and quotes"
// APQC PCF 8.0, element 11779, definition: "Understanding and refining the customer requirements as provided in a RFP (Request for Proposal) or RFI (Request for Information). When compiling the response, they must take into consideration whether the requirements are a match with the strategic or tactical plans of the organization and whether they are able to submit a bid/proposal that is competitive based on an understanding of the offerings of other competing organizations. The next step will be to define the pricing and scheduling of the proposed solution and determine whether the proposal will be profitable for the company if accepted. The bid is then submitted and a notification of whether or not it was successful is received."
export const e3_5_3: Element = {
  id: "3.5.3", level: 3, parent: E3_5,
  pcf_id: 11779,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Quote, type: "stored", place: "inside" },
    { record: Opportunity, type: "stored", place: "inside" },
    { record: CustomerContract, type: "stored", place: "inside" },
    { record: ProposalDocument, type: "compiled", place: "inside" },
    { record: IssueQuoteDecision, type: "stored", place: "inside" },
    { record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Profitability, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: QuotesValidityTimerMovesItToExpiredControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: ProposalRequested },
    { kind: "request", ref: QuoteRequested },
    { kind: "request", ref: QualifiedOpportunityAskedForPrice },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_6,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11781, name: "Receive Request For Proposal (RFP)/Request For Quote (RFQ)"
// APQC PCF 8.0, element 11781, definition: "Accepting procurement proposals."
export const e3_5_3_1: Element = {
  id: "3.5.3.1", level: 4, parent: E3_5_3,
  pcf_id: 11781,
  verb: { generic: hole("not derived yet"), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Opportunity, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11780, name: "Refine customer requirements"
// APQC PCF 8.0, element 11780, definition: "Clarifying the details about procurement requests, such as the scope, timeline, data sources, type and characteristics and evaluation criteria for the goods or services to be delivered, and any additional terms, conditions or special requirements."
export const e3_5_3_2: Element = {
  id: "3.5.3.2", level: 4, parent: E3_5_3,
  pcf_id: 11780,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Opportunity, type: "stored", place: "inside" },
    { record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11782, name: "Review RFP/RFQ request"
// APQC PCF 8.0, element 11782, definition: "Evaluating individual price and delivery solicitations for their strengths and weaknesses. Analyze how closely the submitted bids respond to the requirements outlined in the RFPs."
export const e3_5_3_3: Element = {
  id: "3.5.3.3", level: 4, parent: E3_5_3,
  pcf_id: 11782,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11783, name: "Perform competitive analysis"
// APQC PCF 8.0, element 11783, definition: "Comparing the proposals submitted by different bidders in terms of cost, efficiency and value."
export const e3_5_3_4: Element = {
  id: "3.5.3.4", level: 4, parent: E3_5_3,
  pcf_id: 11783,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11784, name: "Validate with strategy/business plans"
// APQC PCF 8.0, element 11784, definition: "Assessing the business strategy, forecasted performance, financing and cash flow of the proposals."
export const e3_5_3_5: Element = {
  id: "3.5.3.5", level: 4, parent: E3_5_3,
  pcf_id: 11784,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("validate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11785, name: "Understand customer business and requirements"
// APQC PCF 8.0, element 11785, definition: "Deepening knowledge about the customer's field of operation and business needs."
export const e3_5_3_6: Element = {
  id: "3.5.3.6", level: 4, parent: E3_5_3,
  pcf_id: 11785,
  verb: { generic: hole("not derived yet"), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Opportunity, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20015, name: "Develop solution and delivery approach"
// APQC PCF 8.0, element 20015, definition: "Creating a plan with detailed steps about how produce and deliver the goods or services."
export const e3_5_3_7: Element = {
  id: "3.5.3.7", level: 4, parent: E3_5_3,
  pcf_id: 20015,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11787, name: "Identify staffing requirements"
// APQC PCF 8.0, element 11787, definition: "Determining the needs for internal resources and vacancies."
export const e3_5_3_8: Element = {
  id: "3.5.3.8", level: 4, parent: E3_5_3,
  pcf_id: 11787,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11788, name: "Develop pricing and scheduling estimates"
// APQC PCF 8.0, element 11788, definition: "Establishing predicted delivery costs, fees and timelines."
export const e3_5_3_9: Element = {
  id: "3.5.3.9", level: 4, parent: E3_5_3,
  pcf_id: 11788,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Quote, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11789, name: "Conduct profitability analysis"
// APQC PCF 8.0, element 11789, definition: "Reviewing profitability data. Analyze systematically all relevant metrics and parameters. Report findings and make recommendations for changes to operational strategies."
export const e3_5_3_10: Element = {
  id: "3.5.3.10", level: 4, parent: E3_5_3,
  pcf_id: 11789,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Profitability, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20016, name: "Manage internal reviews"
// APQC PCF 8.0, element 20016, definition: "Overseeing the internal review process."
export const e3_5_3_11: Element = {
  id: "3.5.3.11", level: 4, parent: E3_5_3,
  pcf_id: 20016,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20017, name: "Manage internal approvals"
// APQC PCF 8.0, element 20017, definition: "Obtaining required company-internal authorizations."
export const e3_5_3_12: Element = {
  id: "3.5.3.12", level: 4, parent: E3_5_3,
  pcf_id: 20017,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CustomerContract, type: "stored", place: "inside" },
    { record: IssueQuoteDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: IssueQuoteDecision, place: "inside" },
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11790, name: "Submit/present bid/proposal/quote to customer"
// APQC PCF 8.0, element 11790, definition: "Delivering the proposal to the potential client."
export const e3_5_3_13: Element = {
  id: "3.5.3.13", level: 4, parent: E3_5_3,
  pcf_id: 11790,
  verb: { generic: hole("not derived yet"), content: proposed("submit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Quote, type: "stored", place: "inside" },
    { record: ProposalDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: IssueQuoteDecision, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E3_5_3 },
    { ref: QuotesValidityTimerMovesItToExpiredControl, source: E3_5_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20018, name: "Revise bid/proposal/quote"
// APQC PCF 8.0, element 20018, definition: "Amending bids, proposals or quotes with more accurate time, cost or delivery estimates."
export const e3_5_3_14: Element = {
  id: "3.5.3.14", level: 4, parent: E3_5_3,
  pcf_id: 20018,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("revise", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Quote, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11793, name: "Manage notification outcome"
// APQC PCF 8.0, element 11793, definition: "Handling proposals depending on whether they were accepted or rejected."
export const e3_5_3_15: Element = {
  id: "3.5.3.15", level: 4, parent: E3_5_3,
  pcf_id: 11793,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.57), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CustomerContract, type: "stored", place: "inside" },
    { record: Opportunity, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: CustomerContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E3_5_3 },
    { ref: QuotesValidityTimerMovesItToExpiredControl, source: E3_5_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
