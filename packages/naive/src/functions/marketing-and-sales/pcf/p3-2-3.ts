// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2, E3_2_3, E3_2_3_1, E3_3_3, E3_3_3_5, E3_5_2, E3_5_4, E3_5_6, E3_5_7, E3_5_8 } from "./handles.ts";
import { E10_4_3 } from "../../assets/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, GoalTemplate, PolicyTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const PricingAnalysisComputation = owed("pricing-analysis", "computation", "a computation with no module yet");
const PricingPerformanceComputation = owed("pricing-performance", "computation", "a computation with no module yet");
const PricingStrategyDecision = owed("pricing-strategy", "decision", "a decision kind with no module yet", "pricing strategy");
const PricingAnalysis = owed("pricing-analysis", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CostsCrossedLine = owed("costs-crossed-line", "trigger", "an event with no module yet", "costs move past a line");
const OfferAdded = owed("offer-added", "trigger", "an event with no module yet", "an offer is added");
const ProductAdded = owed("product-added", "trigger", "an event with no module yet", "a product is added");
const ValidationPricingAccepted = owed("validation-pricing-accepted", "trigger", "an event with no module yet", "validation pricing is accepted");

// APQC PCF 8.0, element 10123, name: "Define pricing strategy"
// APQC PCF 8.0, element 10123, definition: "Creating a pricing strategy and mechanism that aligns with the benefits of the products/services, as perceived by customers. Chart a strategic course and a methodology that can guide the pricing of products/services. Draw heavily from the customer value proposition and balance the expectations of different divisions inside the organization, while delivering the maximum ROI."
// Ours, printed from the slots below, name: "Define the strategy for pricing"
// Ours, printed from the slots below, definition: "Define the strategy for pricing, so that the separate choices about pricing pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the competitor record. The approach chosen is stated by the pricing strategy decision. What it chooses not to do is stated by the pricing strategy decision. Why it should work is stated by the validation pricing record. Whether it works is seen from pricing performance, which activity 3.3.3.5 computes. It is settled, and changed, only by the decision rights record. It starts when validation pricing is accepted, a product is added, an offer is added or costs move past a line. It reads the validation pricing, product, service offer, competitor, segment, business model and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It records the pricing strategy decision. It computes pricing analysis."
export const e3_2_3: Element = {
  id: "3.2.3", level: 3, parent: E3_2,
  pcf_id: 10123,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: PriceList, words: "pricing" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    approach: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PricingAnalysis, type: "computed", place: "inside", by: PricingAnalysisComputation },
    { record: PricingStrategyDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationPricing, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Segment, place: "inside" },
    { record: BusinessModel, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ValidationPricingAccepted },
    { kind: "event", ref: ProductAdded },
    { kind: "event", ref: OfferAdded },
    { kind: "event", ref: CostsCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E10_4_3,"kind":"control"},{"to":E3_3_3,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 13169, name: "Conduct pricing analysis"
// APQC PCF 8.0, element 13169, definition: "Analyzing marketing objectives, consumer demand, product attributes, competitors' pricing, and economic trends to determine optimum prices for the set of products and services that the company offers or intends to offer by delivering maximum ROI."
// Ours, printed from the slots below, name: "Carry out the assessment of each price the business could ask"
// Ours, printed from the slots below, definition: "Carry out the assessment of each price the business could ask, so that whether each price the business could ask is good enough is known from evidence, and something is done about it. What is looked at is stated by the validation pricing record. It is held against money summary, which activity 9.7.2.1 computes and the competitor record. The evidence is stated by the validation pricing record and the competitor record. What was found is stated by pricing analysis, which activity 3.2.3.1 computes. Who judges is stated by nothing, because code works it out and no person judges it before the pricing decision. What is done about it is stated by the pricing strategy decision. It starts when validation pricing is accepted, a product is added, an offer is added or costs move past a line. It reads the validation pricing, product, service offer, competitor and money summary records. It is held to the decision rights record. The marketing and sales agent performs it. It computes pricing analysis."
export const e3_2_3_1: Element = {
  id: "3.2.3.1", level: 4, parent: E3_2_3,
  pcf_id: 13169,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValidationPricing, words: "each price the business could ask" }, {
    of: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    against: proposed([{ computed: MoneySummaryComputation }, { record: Competitor }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationPricing }, { record: Competitor }], TEMPLATE_DRAFT),
    found: proposed({ computed: PricingAnalysisComputation, from: E3_2_3_1 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works it out and no person judges it before the pricing decision" }, TEMPLATE_DRAFT),
    next: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PricingAnalysis, type: "computed", place: "inside", by: PricingAnalysisComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValidationPricing, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to offer by delivering maximum ROI", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10124, name: "Establish guidelines for applying pricing and discounting of products/services"
// APQC PCF 8.0, element 10124, definition: "Creating a framework that allows for a uniform methodology while determining the price of individual offerings. Devise a blueprint for establishing the pricing of specific products/services. Create guidelines that factor in the cost of production/servicing, price sensitivity, product lifecycle, and the price of competing/substitute products."
// Ours, printed from the slots below, name: "Set the policy on prices and discounts"
// Ours, printed from the slots below, definition: "Set the policy on prices and discounts, so that every case of prices and discounts is decided the same way, without asking each time. The rules are stated by the pricing strategy decision and the price list record. Whom and what they bind is stated by the price list record and the quote record. The figures it fixes are stated by the price list record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the quote record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the pricing decision has no date on which it is read again. It starts when the pricing analysis record is written. It reads the pricing analysis, business model and segment records. It is held to the decision rights record. The marketing and sales agent performs it. It records the pricing strategy decision."
export const e3_2_3_2: Element = {
  id: "3.2.3.2", level: 4, parent: E3_2_3,
  pcf_id: 10124,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PriceList, words: "prices and discounts" }, {
    rules: proposed([{ decision: PricingStrategyDecision }, { record: PriceList }], TEMPLATE_DRAFT),
    binds: proposed([{ record: PriceList }, { record: Quote }], TEMPLATE_DRAFT),
    limits: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: Quote }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the pricing decision has no date on which it is read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PricingStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PricingAnalysis, place: "inside" },
    { record: BusinessModel, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19999, name: "Establish pricing targets"
// APQC PCF 8.0, element 19999, definition: "Determining optimum prices for individual products or services on the basis of the cost of producing, distributing and marketing the offerings, pricing analysis and general pricing strategy."
// Ours, printed from the slots below, name: "Set each goal for a product's price"
// Ours, printed from the slots below, definition: "Set each goal for a product's price, so that everyone working on a product's price can tell what is meant to become true, and whether it has. What is true once it is met is stated by the pricing strategy decision. The figure that shows it is stated by pricing performance, which activity 3.3.3.5 computes. The date it is meant for is stated by nothing, because the pricing decision gives a target price no date. Who answers for it is stated by nothing, because no record names who answers for reaching a target price. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the pricing analysis record is written. It reads the pricing analysis, product and service offer records. It is held to the decision rights record. The marketing and sales agent performs it. It records the pricing strategy decision."
export const e3_2_3_3: Element = {
  id: "3.2.3.3", level: 4, parent: E3_2_3,
  pcf_id: 19999,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: PriceList, words: "a product's price" }, {
    true_when: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    measure: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
    due: proposed({ none: "the pricing decision gives a target price no date" }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for reaching a target price" }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PricingStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PricingAnalysis, place: "inside" },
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

// APQC PCF 8.0, element 10125, name: "Approve pricing strategies/policies and targets"
// APQC PCF 8.0, element 10125, definition: "Confirming the strategy and specifications developed for pricing the organization's products/services. Approve pricing guidelines by vetting the soundness of the methodology and the guidelines' alignment with the value proposition."
// Ours, printed from the slots below, name: "Approve the decision about how the business prices"
// Ours, printed from the slots below, definition: "Approve the decision about how the business prices, so that the choice about how the business prices is made once, by the one who may make it, for reasons that can be read later. The question is stated by the pricing strategy decision. What could be chosen is stated by the pricing strategy decision. The options are judged by the goal record and the value proposition record. What is known about each option is stated by pricing analysis, which activity 3.2.3.1 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the price list record. It starts when the pricing analysis record is written. It reads the pricing strategy and pricing analysis records. It is held to the decision rights record. The founder performs it. It records the pricing strategy decision."
export const e3_2_3_4: Element = {
  id: "3.2.3.4", level: 4, parent: E3_2_3,
  pcf_id: 10125,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DecisionTemplate, { of: PricingStrategyDecision, words: "how the business prices" }, {
    question: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: ValueProposition }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: PricingAnalysisComputation, from: E3_2_3_1 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PricingStrategyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PricingStrategyDecision, place: "inside" },
    { record: PricingAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
