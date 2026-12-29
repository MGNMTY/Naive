import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_6_6, E13_7_3 } from "../../../capabilities/handles.ts";
import { E3, E3_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { RequestTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, OfferRequirementOrStaffingRequest, Profitability, ProposalDocument, QuotesValidityTimerMovesItToExpiredControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { CustomerRequirement } from "../../../../records/types/customer-requirement.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Quote } from "../../../../records/types/quote.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSolution } from "../../../../records/types/service-solution.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const ProposalRequested = owed("proposal-requested", "trigger", "a request with no module yet", "a request for a proposal arrives");
const QuoteRequested = owed("quote-requested", "trigger", "a request with no module yet", "a request for a quote arrives");
const QualifiedOpportunityAskedForPrice = owed("qualified-opportunity-asked-for-price", "trigger", "a request with no module yet", "a qualified opportunity asks for a price");

// APQC PCF 8.0, element 11779, name: "Develop and manage sales proposals, bids, and quotes"
// APQC PCF 8.0, element 11779, definition: "Understanding and refining the customer requirements as provided in a RFP (Request for Proposal) or RFI (Request for Information). When compiling the response, they must take into consideration whether the requirements are a match with the strategic or tactical plans of the organization and whether they are able to submit a bid/proposal that is competitive based on an understanding of the offerings of other competing organizations. The next step will be to define the pricing and scheduling of the proposed solution and determine whether the proposal will be profitable for the company if accepted. The bid is then submitted and a notification of whether or not it was successful is received."
// Ours, printed from the slots below, name: "Answer each request for a priced offer"
// Ours, printed from the slots below, definition: "Answer each request for a priced offer, so that whoever asks for a priced offer gets a fair answer in time. Who asks is stated by the opportunity record. What is asked is stated by the opportunity record. What entitles them to it is stated by nothing, because a buyer needs no right to ask for a price. Who may answer it is stated by the decision rights record. By when it is answered is stated by the opportunity record. The answer, and why, is stated by the quote record, the proposal record and the decision record. It starts when a request for a proposal arrives, a request for a quote arrives or a qualified opportunity asks for a price. It reads the opportunity, price list, product, product capability, service offer, competitor, team plan, risk, obligation, money summary, profitability, goal and decision rights records. It is held to the decision rights record and the rule that a quote past its validity date expires. The marketing and sales agent performs it. It writes the quote, opportunity, contract, decision record, customer requirement, service solution, meeting and customer account records. It raises an offer, requirement or staffing request. It compiles proposal."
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
    answer: proposed([{ record: Quote }, { record: ProposalDocument }, { record: DecisionRecord }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Quote, type: "stored", place: "inside" },
    { record: Opportunity, type: "stored", place: "inside" },
    { record: Contract, type: "stored", place: "inside" },
    { record: ProposalDocument, type: "compiled", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: OfferRequirementOrStaffingRequest, type: "stored", place: "inside" },
    { record: CustomerRequirement, type: "stored", place: "inside" },
    { record: ServiceSolution, type: "stored", place: "inside" },
    { record: Meeting, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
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
    { record: Goal, place: "inside" },
    { record: DecisionRights, place: "inside" },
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
