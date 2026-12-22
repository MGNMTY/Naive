// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_5, E3_5_3, E3_5_3_2, E3_5_3_8 } from "./handles.ts";
import { E13_6_6, E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, CommunicationTemplate, CompetitorTemplate, DecisionTemplate, DesignTemplate, InformationTemplate, NeedTemplate, PlanTemplate, PriceTemplate, RequestTemplate, RequirementTemplate, RoleTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const ProfitabilityComputation = owed("profitability", "computation", "a computation with no module yet");
const QuotesValidityTimerMovesItToExpiredControl = owed("quotes-validity-timer-moves-it-to-expired", "control", "a rule the function views name, with no module yet", "rule that a quote past its validity date expires");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const IssueQuoteDecision = owed("issue-quote", "decision", "a decision kind with no module yet", "issue quote");
const ProposalDocument = owed("proposal", "document-kind", "a document kind with no module yet", "proposal");
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");
const Profitability = owed("profitability", "record-type", "a derived record type with no module yet");
const OfferRequirementOrStaffingRequest = owed("offer-requirement-or-staffing", "request", "a request kind with no module yet", "offer, requirement or staffing");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProposalRequested = owed("proposal-requested", "trigger", "a request with no module yet", "a request for a proposal arrives");
const QualifiedOpportunityAskedForPrice = owed("qualified-opportunity-asked-for-price", "trigger", "a request with no module yet", "a qualified opportunity asks for a price");
const QuoteRequested = owed("quote-requested", "trigger", "a request with no module yet", "a request for a quote arrives");

// APQC PCF 8.0, element 11779, name: "Develop and manage sales proposals, bids, and quotes"
// APQC PCF 8.0, element 11779, definition: "Understanding and refining the customer requirements as provided in a RFP (Request for Proposal) or RFI (Request for Information). When compiling the response, they must take into consideration whether the requirements are a match with the strategic or tactical plans of the organization and whether they are able to submit a bid/proposal that is competitive based on an understanding of the offerings of other competing organizations. The next step will be to define the pricing and scheduling of the proposed solution and determine whether the proposal will be profitable for the company if accepted. The bid is then submitted and a notification of whether or not it was successful is received."
// Ours, printed from the slots below, name: "Answer each request for a priced offer"
// Ours, printed from the slots below, definition: "Answer each request for a priced offer, so that whoever asks for a priced offer gets a fair answer in time. Who asks is stated by the opportunity record. What is asked is stated by the opportunity record. What entitles them to it is stated by nothing, because a buyer needs no right to ask for a price. Who may answer it is stated by the decision rights record. By when it is answered is stated by the opportunity record. The answer, and why, is stated by the quote record, the proposal record and the issue quote decision. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity, price list, product, product capability, service offer, competitor, team plan, risk, obligation, money summary and profitability records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the quote, opportunity and customer contract records. It records the issue quote decision. It raises an offer, requirement or staffing request. It compiles proposal."
export const e3_5_3: Element = {
  id: "3.5.3", level: 3, parent: E3_5,
  pcf_id: 11779,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Quote, words: "a priced offer" }, {
    asker: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    asked: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "a buyer needs no right to ask for a price" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Quote }, { record: ProposalDocument }, { decision: IssueQuoteDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_6,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11781, name: "Receive Request For Proposal (RFP)/Request For Quote (RFQ)"
// APQC PCF 8.0, element 11781, definition: "Accepting procurement proposals."
// Ours, printed from the slots below, name: "Receive each request for a written proposal or quote"
// Ours, printed from the slots below, definition: "Receive each request for a written proposal or quote, so that whoever asks for a written proposal or quote gets a fair answer in time. Who asks is stated by the opportunity record. What is asked is stated by the opportunity record. What entitles them to it is stated by nothing, because a buyer needs no right to ask for a price. Who may answer it is stated by the decision rights record. By when it is answered is stated by the opportunity record. The answer, and why, is stated by the quote record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity record. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_3_1: Element = {
  id: "3.5.3.1", level: 4, parent: E3_5_3,
  pcf_id: 11781,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequestTemplate, { of: Opportunity, words: "a written proposal or quote" }, {
    asker: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    asked: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "a buyer needs no right to ask for a price" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    answer: proposed({ record: Quote }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Opportunity, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11780, name: "Refine customer requirements"
// APQC PCF 8.0, element 11780, definition: "Clarifying the details about procurement requests, such as the scope, timeline, data sources, type and characteristics and evaluation criteria for the goods or services to be delivered, and any additional terms, conditions or special requirements."
// Ours, printed from the slots below, name: "Refine each requirement of the solution a buyer asks for"
// Ours, printed from the slots below, definition: "Refine each requirement of the solution a buyer asks for, so that whoever makes the solution a buyer asks for, and whoever checks it, mean the same thing by done. What must hold is stated by the opportunity record. Where it comes from is stated by the opportunity record. What must meet it is stated by the product record and an offer, requirement or staffing request that activity 3.5.3.2 raises. By when it must hold is stated by the opportunity record. That it holds is shown by nothing, because nothing checks a buyer's requirement until the work is delivered. It is changed or dropped only by the opportunity record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity and product records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the opportunity record. It raises an offer, requirement or staffing request."
export const e3_5_3_2: Element = {
  id: "3.5.3.2", level: 4, parent: E3_5_3,
  pcf_id: 11780,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: Opportunity, words: "the solution a buyer asks for" }, {
    must_hold: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_2 }], TEMPLATE_DRAFT),
    due: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    check: proposed({ none: "nothing checks a buyer's requirement until the work is delivered" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Opportunity, type: "stored", place: "inside" },
    { record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11782, name: "Review RFP/RFQ request"
// APQC PCF 8.0, element 11782, definition: "Evaluating individual price and delivery solicitations for their strengths and weaknesses. Analyze how closely the submitted bids respond to the requirements outlined in the RFPs."
// Ours, printed from the slots below, name: "Make the assessment of the work a buyer asks the business to bid for"
// Ours, printed from the slots below, definition: "Make the assessment of the work a buyer asks the business to bid for, so that whether the work a buyer asks the business to bid for is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the product capability record. The evidence is stated by the opportunity record, the product capability record and the risk record. What was found is stated by the issue quote decision. Who judges is stated by the issue quote decision. What is done about it is stated by the issue quote decision. It starts when the opportunity record is written. It reads the opportunity, product capability and risk records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_3: Element = {
  id: "3.5.3.3", level: 4, parent: E3_5_3,
  pcf_id: 11782,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Opportunity, words: "the work a buyer asks the business to bid for" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Opportunity }, { record: ProductCapability }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    by: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    next: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11783, name: "Perform competitive analysis"
// APQC PCF 8.0, element 11783, definition: "Comparing the proposals submitted by different bidders in terms of cost, efficiency and value."
// Ours, printed from the slots below, name: "Analyze each competitor of the business's bid for a sale"
// Ours, printed from the slots below, definition: "Analyze each competitor of the business's bid for a sale, so that the business sees whom its customers could choose in its place, and why they would. The customers both serve are stated by the competitor record and the opportunity record. What it offers them is stated by the competitor record. What it does and does not do beside the product is stated by the competitor record. What it is likely to do next is stated by the competitor record. It starts when the opportunity record is written. It reads the opportunity, competitor and product records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_4: Element = {
  id: "3.5.3.4", level: 4, parent: E3_5_3,
  pcf_id: 11783,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetitorTemplate, { of: Quote, words: "the business's bid for a sale" }, {
    customers: proposed([{ record: Competitor }, { record: Opportunity }], TEMPLATE_DRAFT),
    offering: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    comparison: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    next_move: proposed({ record: Competitor }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11784, name: "Validate with strategy/business plans"
// APQC PCF 8.0, element 11784, definition: "Assessing the business strategy, forecasted performance, financing and cash flow of the proposals."
// Ours, printed from the slots below, name: "Make the assessment of a bid's fit with the business's plans and cash"
// Ours, printed from the slots below, definition: "Make the assessment of a bid's fit with the business's plans and cash, so that whether a bid's fit with the business's plans and cash is good enough is known from evidence, and something is done about it. What is looked at is stated by the opportunity record. It is held against the goal record and money summary, which activity 9.7.2.1 computes. The evidence is stated by the opportunity record and money summary, which activity 9.7.2.1 computes. What was found is stated by the issue quote decision. Who judges is stated by the issue quote decision. What is done about it is stated by the issue quote decision. It starts when the opportunity record is written. It reads the opportunity and money summary records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_5: Element = {
  id: "3.5.3.5", level: 4, parent: E3_5_3,
  pcf_id: 11784,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Quote, words: "a bid's fit with the business's plans and cash" }, {
    of: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Opportunity }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    found: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    by: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    next: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11785, name: "Understand customer business and requirements"
// APQC PCF 8.0, element 11785, definition: "Deepening knowledge about the customer's field of operation and business needs."
// Ours, printed from the slots below, name: "Understand each need of a buyer's own business"
// Ours, printed from the slots below, definition: "Understand each need of a buyer's own business, so that the business can tell which needs of a buyer's own business are worth meeting, and when one has been met. Who has it is stated by the opportunity record. What is lacking is stated by the opportunity record. Whether it is needed or wanted is stated by nothing, because no record says whether a buyer needs a thing or only wants it. How often it is felt, and what it costs, is stated by the opportunity record. How it is met today is stated by nothing, because no record says how this buyer copes today. That it is real is shown by the interaction record. What would count as met is stated by the opportunity record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity record. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the opportunity record."
export const e3_5_3_6: Element = {
  id: "3.5.3.6", level: 4, parent: E3_5_3,
  pcf_id: 11785,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: Opportunity, words: "a buyer's own business" }, {
    who: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    lack: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether a buyer needs a thing or only wants it" }, TEMPLATE_DRAFT),
    weight: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    met_today: proposed({ none: "no record says how this buyer copes today" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    met_when: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Opportunity, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Opportunity, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20015, name: "Develop solution and delivery approach"
// APQC PCF 8.0, element 20015, definition: "Creating a plan with detailed steps about how produce and deliver the goods or services."
// Ours, printed from the slots below, name: "Develop the design of the solution offered to one buyer"
// Ours, printed from the slots below, definition: "Develop the design of the solution offered to one buyer, so that whoever makes the solution offered to one buyer knows what to make, and it does what it is for once made. What it must do is stated by the opportunity record. Its parts, and how they fit, are stated by the service offer record, the product record and the product capability record. How it behaves in use is stated by the product capability record. What it must stay within is stated by the opportunity record and the service offer record. Why this was chosen is stated by nothing, because no record says why one solution was chosen for a buyer over another. That it works is shown by the product capability record. It is approved only by the decision rights record. Its other object is the plan for making and delivering the solution offered to one buyer, so that those who work on making and delivering the solution offered to one buyer reach one result by a date, and each knows their part. The result it is meant to reach is stated by the opportunity record. The work that gets there is stated by the service offer record. Who does each part is stated by the team plan record. By when each part is done is stated by the service offer record. The money and hours it may use are stated by nothing, because no record says what delivering one buyer's solution may cost before it is quoted. What it takes for granted is stated by the service offer record. Whether it is on course is seen from nothing, because delivery has not begun, so there is no progress to see. It is approved only by the decision rights record. It starts when the opportunity record is written. It reads the opportunity, service offer, product and product capability records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It raises an offer, requirement or staffing request."
export const e3_5_3_7: Element = {
  id: "3.5.3.7", level: 4, parent: E3_5_3,
  pcf_id: 20015,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: Opportunity, words: "the solution offered to one buyer" }, {
    does: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    made_of: proposed([{ record: ServiceOffer }, { record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Opportunity }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one solution was chosen for a buyer over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PlanTemplate, { of: ServiceOffer, words: "making and delivering the solution offered to one buyer" }, {
      result: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
      work: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      dates: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      cost: proposed({ none: "no record says what delivering one buyer's solution may cost before it is quoted" }, TEMPLATE_DRAFT),
      assumptions: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      progress: proposed({ none: "delivery has not begun, so there is no progress to see" }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11787, name: "Identify staffing requirements"
// APQC PCF 8.0, element 11787, definition: "Determining the needs for internal resources and vacancies."
// Ours, printed from the slots below, name: "Identify each role in the team that would deliver a bid"
// Ours, printed from the slots below, definition: "Identify each role in the team that would deliver a bid, so that every part of the team that would deliver a bid has one holder who knows it is theirs. What its holder answers for is stated by the team plan record and an offer, requirement or staffing request that activity 3.5.3.8 raises. What its holder may decide is stated by the team plan record. What its holder must be able to do is stated by an offer, requirement or staffing request that activity 3.5.3.8 raises. Who holds it is stated by the team plan record. Who oversees it is stated by nothing, because the team plan does not say who oversees each role. Who stands in is stated by nothing, because the team plan does not say who stands in. It starts when the opportunity record is written. It reads the opportunity and team plan records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It raises an offer, requirement or staffing request."
export const e3_5_3_8: Element = {
  id: "3.5.3.8", level: 4, parent: E3_5_3,
  pcf_id: 11787,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: TeamPlan, words: "the team that would deliver a bid" }, {
    does: proposed([{ record: TeamPlan }, { request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_8 }], TEMPLATE_DRAFT),
    may: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    needs: proposed({ request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_8 }, TEMPLATE_DRAFT),
    holder: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ none: "the team plan does not say who oversees each role" }, TEMPLATE_DRAFT),
    cover: proposed({ none: "the team plan does not say who stands in" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11788, name: "Develop pricing and scheduling estimates"
// APQC PCF 8.0, element 11788, definition: "Establishing predicted delivery costs, fees and timelines."
// Ours, printed from the slots below, name: "Estimate the price of the work in a quote"
// Ours, printed from the slots below, definition: "Estimate the price of the work in a quote, so that customers find the work in a quote worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the quote record. Which customers it holds for is stated by the quote record. The costs it must cover are stated by profitability, which process 9.1.3 computes. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record. How customers answer it is seen from the quote record and the opportunity record. Its other object is the schedule for the work in a quote, so that everyone and everything the work in a quote needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the quote record. When each item starts and ends is stated by the quote record and the service offer record. Who and what each item needs is stated by an offer, requirement or staffing request that activity 3.5.3.8 raises. What must come before what is stated by nothing, because no record says which part of quoted work comes first. What gives way when two collide is stated by nothing, because no record says what gives way when quoted work collides with other work. An item is moved only by the decision rights record. It starts when the opportunity record is written. It reads the opportunity, price list, product and service offer records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the quote record."
export const e3_5_3_9: Element = {
  id: "3.5.3.9", level: 4, parent: E3_5_3,
  pcf_id: 11788,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("estimate", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: Quote, words: "the work in a quote" }, {
    amount: proposed({ record: Quote }, TEMPLATE_DRAFT),
    for: proposed({ record: Quote }, TEMPLATE_DRAFT),
    covers: proposed({ computed: ProfitabilityComputation }, TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    worked: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ScheduleTemplate, { of: Quote, words: "the work in a quote" }, {
      items: proposed({ record: Quote }, TEMPLATE_DRAFT),
      times: proposed([{ record: Quote }, { record: ServiceOffer }], TEMPLATE_DRAFT),
      uses: proposed({ request: OfferRequirementOrStaffingRequest, raised_by: E3_5_3_8 }, TEMPLATE_DRAFT),
      order: proposed({ none: "no record says which part of quoted work comes first" }, TEMPLATE_DRAFT),
      clash: proposed({ none: "no record says what gives way when quoted work collides with other work" }, TEMPLATE_DRAFT),
      changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Quote, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11789, name: "Conduct profitability analysis"
// APQC PCF 8.0, element 11789, definition: "Reviewing profitability data. Analyze systematically all relevant metrics and parameters. Report findings and make recommendations for changes to operational strategies."
// Ours, printed from the slots below, name: "Make the assessment of the profit a quote would bring"
// Ours, printed from the slots below, definition: "Make the assessment of the profit a quote would bring, so that whether the profit a quote would bring is good enough is known from evidence, and something is done about it. What is looked at is stated by the quote record. It is held against nothing, because no record says how much profit a quote must bring. The evidence is stated by the quote record, profitability, which process 9.1.3 computes and money summary, which activity 9.7.2.1 computes. What was found is stated by the issue quote decision. Who judges is stated by the issue quote decision. What is done about it is stated by the issue quote decision. It starts when the quote record is written. It reads the quote, profitability and money summary records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_10: Element = {
  id: "3.5.3.10", level: 4, parent: E3_5_3,
  pcf_id: 11789,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Quote, words: "the profit a quote would bring" }, {
    of: proposed({ record: Quote }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how much profit a quote must bring" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Quote }, { computed: ProfitabilityComputation }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    found: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    by: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    next: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Profitability, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20016, name: "Manage internal reviews"
// APQC PCF 8.0, element 20016, definition: "Overseeing the internal review process."
// Ours, printed from the slots below, name: "Make the assessment of a finished quote before approval"
// Ours, printed from the slots below, definition: "Make the assessment of a finished quote before approval, so that whether a finished quote before approval is good enough is known from evidence, and something is done about it. What is looked at is stated by the quote record. It is held against the risk record and the obligation record. The evidence is stated by the quote record, the risk record and the obligation record. What was found is stated by the issue quote decision. Who judges is stated by the issue quote decision. What is done about it is stated by the issue quote decision. It starts when the quote record is written. It reads the quote, risk and obligation records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It records the issue quote decision."
export const e3_5_3_11: Element = {
  id: "3.5.3.11", level: 4, parent: E3_5_3,
  pcf_id: 20016,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Quote, words: "a finished quote before approval" }, {
    of: proposed({ record: Quote }, TEMPLATE_DRAFT),
    against: proposed([{ record: Risk }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Quote }, { record: Risk }, { record: Obligation }], TEMPLATE_DRAFT),
    found: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    by: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    next: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IssueQuoteDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20017, name: "Manage internal approvals"
// APQC PCF 8.0, element 20017, definition: "Obtaining required company-internal authorizations."
// Ours, printed from the slots below, name: "Make the decision about whether a quote may be sent"
// Ours, printed from the slots below, definition: "Make the decision about whether a quote may be sent, so that the choice about whether a quote may be sent is made once, by the one who may make it, for reasons that can be read later. The question is stated by the issue quote decision. What could be chosen is stated by the issue quote decision. The options are judged by the obligation record and the opportunity record. What is known about each option is stated by the issue quote decision and the quote record. Who may decide is stated by the decision rights record. What follows from it is stated by the issue quote decision and the customer contract record. It starts when the quote record is written or the opportunity record is written. It reads the issue quote, quote, opportunity and obligation records. It is held to the decision rights record. The founder performs it. It writes the customer contract record. It records the issue quote decision."
export const e3_5_3_12: Element = {
  id: "3.5.3.12", level: 4, parent: E3_5_3,
  pcf_id: 20017,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Quote, words: "whether a quote may be sent" }, {
    question: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: IssueQuoteDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Obligation }, { record: Opportunity }], TEMPLATE_DRAFT),
    evidence: proposed([{ decision: IssueQuoteDecision }, { record: Quote }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: IssueQuoteDecision }, { record: CustomerContract }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11790, name: "Submit/present bid/proposal/quote to customer"
// APQC PCF 8.0, element 11790, definition: "Delivering the proposal to the potential client."
// Ours, printed from the slots below, name: "Send the communication about an approved proposal and its price"
// Ours, printed from the slots below, definition: "Send the communication about an approved proposal and its price, so that the people an approved proposal and its price matters to know what they need to know, in time to use it. Whom it is for is stated by the opportunity record and the quote record. What it says is stated by the proposal record and the quote record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the quote record and the opportunity record. It goes out only once approved by the issue quote decision and the decision rights record. It starts when the issue quote decision is taken, the opportunity record is written or the customer contract record is written. It reads the quote, issue quote, opportunity and customer contract records. It is held to the decision rights record and the rule that a quote past its validity date expires. The founder performs it. It writes the quote record. It compiles proposal."
export const e3_5_3_13: Element = {
  id: "3.5.3.13", level: 4, parent: E3_5_3,
  pcf_id: 11790,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Quote, words: "an approved proposal and its price" }, {
    audience: proposed([{ record: Opportunity }, { record: Quote }], TEMPLATE_DRAFT),
    message: proposed([{ record: ProposalDocument }, { record: Quote }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
    approved_by: proposed([{ decision: IssueQuoteDecision }, { record: DecisionRights }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20018, name: "Revise bid/proposal/quote"
// APQC PCF 8.0, element 20018, definition: "Amending bids, proposals or quotes with more accurate time, cost or delivery estimates."
// Ours, printed from the slots below, name: "Make each change to a quote already sent"
// Ours, printed from the slots below, definition: "Make each change to a quote already sent, so that a quote already sent is altered on purpose, and what depended on the old way still works. What is altered is stated by the quote record. Why it is made is stated by the opportunity record. Whom and what it touches is stated by the opportunity record and the quote record. What could go wrong is stated by nothing, because no record says what a revised quote could upset. How it is undone is stated by the quote record. It is approved only by the decision rights record. That it took hold is shown by the quote record. It starts when the opportunity record is written. It reads the quote, opportunity and price list records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the quote record."
export const e3_5_3_14: Element = {
  id: "3.5.3.14", level: 4, parent: E3_5_3,
  pcf_id: 20018,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Quote, words: "a quote already sent" }, {
    from_to: proposed({ record: Quote }, TEMPLATE_DRAFT),
    reason: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Opportunity }, { record: Quote }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a revised quote could upset" }, TEMPLATE_DRAFT),
    back: proposed({ record: Quote }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Quote }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Quote, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11793, name: "Manage notification outcome"
// APQC PCF 8.0, element 11793, definition: "Handling proposals depending on whether they were accepted or rejected."
// Ours, printed from the slots below, name: "Act on the information about a buyer's yes or no to a quote"
// Ours, printed from the slots below, definition: "Act on the information about a buyer's yes or no to a quote, so that anyone who may see it can rely on what is on record about a buyer's yes or no to a quote. What it says is stated by the quote record and the opportunity record. Where it comes from is stated by the quote record and the opportunity record. What it is used for is stated by the customer contract record and the opportunity record. That it is right is shown by the customer contract record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by the access and retention decision. It starts when the quote record is written. It reads the quote, opportunity and customer contract records. It is held to the decision rights record and the rule that a quote past its validity date expires. The founder performs it. It writes the customer contract and opportunity records."
export const e3_5_3_15: Element = {
  id: "3.5.3.15", level: 4, parent: E3_5_3,
  pcf_id: 11793,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.57), content: proposed("act on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Quote, words: "a buyer's yes or no to a quote" }, {
    holds: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
    source: proposed([{ record: Quote }, { record: Opportunity }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: CustomerContract }, { record: Opportunity }], TEMPLATE_DRAFT),
    correct: proposed({ record: CustomerContract }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
