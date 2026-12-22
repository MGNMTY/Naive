// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3, E3_3, E3_3_3, E3_3_3_5, E3_3_3_10, E3_3_3_11, E3_3_4_6, E3_4_1_4, E3_5_6, E3_5_8 } from "./handles.ts";
import { E10_4_3 } from "../../assets/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, CommunicationTemplate, CompensationTemplate, CostTemplate, PerformanceTemplate, PriceTemplate, RequestTemplate } from "../../metamodel/head-nouns.ts";
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CompetitivePricingReviewComputation = owed("competitive-pricing-review", "computation", "a computation with no module yet");
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const PricingPerformanceComputation = owed("pricing-performance", "computation", "a computation with no module yet");
const PromotionPerformanceComputation = owed("promotion-performance", "computation", "a computation with no module yet");
const SalesForecastComputation = owed("sales-forecast", "computation", "a computation with no module yet");
const PricingStrategyDecision = owed("pricing-strategy", "decision", "a decision kind with no module yet", "pricing strategy");
const PriceChangeNoticeDocument = owed("price-change-notice", "document-kind", "a document kind with no module yet", "price change notice");
const CompetitivePricingReview = owed("competitive-pricing-review", "record-type", "a derived record type with no module yet");
const PricingPerformance = owed("pricing-performance", "record-type", "a derived record type with no module yet");
const SalesForecast = owed("sales-forecast", "record-type", "a derived record type with no module yet");
const RegulatoryApprovalRequest = owed("regulatory-approval", "request", "a request kind with no module yet", "regulatory approval");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PricingPerformanceCrossedLine = owed("pricing-performance-crossed-line", "trigger", "an event with no module yet", "pricing performance crosses a line");
const PricingStrategyDecided = owed("pricing-strategy-decided", "trigger", "an event with no module yet", "the pricing strategy decision is taken");

// APQC PCF 8.0, element 20593, name: "Develop and manage pricing"
// APQC PCF 8.0, element 20593, definition: "Determining and maintaining a pricing mechanism based on forecasted sales and that enables a pricing equilibrium for the lifecycles of products/services. Create a pricing mechanism, factoring in attributes relating to the market, customers, sales, and the cost of production. Implement this pricing mechanism over all products/services. Analyze its performance, and adjust accordingly."
// Ours, printed from the slots below, name: "Set and manage the price of everything the business sells"
// Ours, printed from the slots below, definition: "Set and manage the price of everything the business sells, so that customers find everything the business sells worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the segment record. The costs it must cover are stated by the validation pricing record. What customers compare it with is stated by the competitor record and competitive pricing review, which activity 3.3.3.11 computes. A lower price is allowed only by the price list record and the decision rights record. How customers answer it is seen from pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the product, service offer, validation pricing, competitor, segment, campaign, sales forecast and money summary records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It writes the price list record. It raises a regulatory approval request. It computes pricing performance and competitive pricing review. It compiles price change notice."
export const e3_3_3: Element = {
  id: "3.3.3", level: 3, parent: E3_3,
  pcf_id: 20593,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("set and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "everything the business sells" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: Segment }, TEMPLATE_DRAFT),
    covers: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    compared: proposed([{ record: Competitor }, { computed: CompetitivePricingReviewComputation, from: E3_3_3_11 }], TEMPLATE_DRAFT),
    discount: proposed([{ record: PriceList }, { record: DecisionRights }], TEMPLATE_DRAFT),
    worked: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PriceList, type: "stored", place: "inside" },
    { record: PricingPerformance, type: "computed", place: "inside", by: PricingPerformanceComputation },
    { record: CompetitivePricingReview, type: "computed", place: "inside", by: CompetitivePricingReviewComputation },
    { record: PriceChangeNoticeDocument, type: "compiled", place: "inside" },
    { record: RegulatoryApprovalRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: SalesForecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PricingStrategyDecision, source: E3 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PricingStrategyDecided },
    { kind: "event", ref: PricingPerformanceCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_6,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E10_4_3,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 20009, name: "Understand resource requirements for each product/service and delivery channel/method"
// APQC PCF 8.0, element 20009, definition: "Determining the production and distribution costs for each product or service, and each channel or method as factors in determining overall pricing."
// Ours, printed from the slots below, name: "Work out the cost of making and delivering each product"
// Ours, printed from the slots below, definition: "Work out the cost of making and delivering each product, so that the business knows what making and delivering each product really takes, and whether it is worth it. The amount is stated by the bill of materials record, the validation pricing record and the channel record. What makes it go up or down is stated by the bill of materials record and the channel record. What it buys is stated by the product record and the service offer record. What it is charged to is stated by nothing, because no record ties the cost of one product to a line of the budget. What is done about it is stated by the price list record. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the product, service offer and money summary records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_1: Element = {
  id: "3.3.3.1", level: 4, parent: E3_3_3,
  pcf_id: 20009,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: Product, words: "making and delivering each product" }, {
    amount: proposed([{ record: BillOfMaterials }, { record: ValidationPricing }, { record: Channel }], TEMPLATE_DRAFT),
    cause: proposed([{ record: BillOfMaterials }, { record: Channel }], TEMPLATE_DRAFT),
    buys: proposed([{ record: Product }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    charged_to: proposed({ none: "no record ties the cost of one product to a line of the budget" }, TEMPLATE_DRAFT),
    answer: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18948, name: "Determine corporate incentives"
// APQC PCF 8.0, element 18948, definition: "Introducing financial inducements, such as discounts, to distributors, resellers or vendors as a motivation to prioritize selling company's products or services over those of its competitors."
// Ours, printed from the slots below, name: "Set the compensation for selling the business's products first"
// Ours, printed from the slots below, definition: "Set the compensation for selling the business's products first, so that people are paid fairly and on time for selling the business's products first, in a way the business can afford. Who receives it is stated by the partner record and the channel record. What is given, and how much, is stated by the price list record. What earns it is stated by the price list record. The rule that sets it is stated by the pricing strategy decision. When it is given is stated by the price list record. It is approved only by the decision rights record. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list and money summary records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_2: Element = {
  id: "3.3.3.2", level: 4, parent: E3_3_3,
  pcf_id: 18948,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CompensationTemplate, { of: Partner, words: "selling the business's products first" }, {
    who: proposed([{ record: Partner }, { record: Channel }], TEMPLATE_DRAFT),
    what: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    rule: proposed({ decision: PricingStrategyDecision }, TEMPLATE_DRAFT),
    when: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PricingStrategyDecision, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10163, name: "Determine pricing based on volume/unit forecast"
// APQC PCF 8.0, element 10163, definition: "Establishing a dynamic pricing mechanism for the organization's offerings that is supported by the number of units in production. Outline a system for determining the optimum price point for each product/service. Based this model on an estimation of the volume of anticipated sales for each offering and variable costs."
// Ours, printed from the slots below, name: "Work out the price of a product at its expected sales volume"
// Ours, printed from the slots below, definition: "Work out the price of a product at its expected sales volume, so that customers find a product at its expected sales volume worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the price list record. The costs it must cover are stated by the validation pricing record and the bill of materials record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record. How customers answer it is seen from sales forecast, which activity 3.4.1.4 computes and pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the product, service offer, validation pricing and sales forecast records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_3: Element = {
  id: "3.3.3.3", level: 4, parent: E3_3_3,
  pcf_id: 10163,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "a product at its expected sales volume" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    covers: proposed([{ record: ValidationPricing }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    worked: proposed([{ computed: SalesForecastComputation, from: E3_4_1_4 }, { computed: PricingPerformanceComputation, from: E3_3_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: SalesForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PricingStrategyDecision, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10164, name: "Execute pricing plan"
// APQC PCF 8.0, element 10164, definition: "Implementing the pricing mechanism to determine prices for all individual offerings in the organizational portfolio. Calculate the prices of all offerings based on the established methodology and/or formulaic structure."
// Ours, printed from the slots below, name: "Put into effect the price of each item on the price list"
// Ours, printed from the slots below, definition: "Put into effect the price of each item on the price list, so that customers find each item on the price list worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the price list record. The costs it must cover are stated by the validation pricing record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record and the decision rights record. How customers answer it is seen from pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list, product and service offer records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_4: Element = {
  id: "3.3.3.4", level: 4, parent: E3_3_3,
  pcf_id: 10164,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.48), content: proposed("put into effect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "each item on the price list" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    covers: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed([{ record: PriceList }, { record: DecisionRights }], TEMPLATE_DRAFT),
    worked: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PricingStrategyDecision, source: E3_3_3 },
    { ref: DecisionRights, source: E3_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine prices for all individual offerings in the organizational portfolio", DEFINITION_CUE, 0.84, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10165, name: "Evaluate pricing performance"
// APQC PCF 8.0, element 10165, definition: "Examining the efficiency of pricing with the objective of identifying any divergence from the equilibrium prices and avoiding any deadweight loss. Gauge the performance of the pricing plan by tracking growth in the revenue and/or customer uptake, secured as a result of new prices. Measure the performance of pricing by periodically checking the profits generated from the sale of each of the organization's offerings against the backdrop of any events that may have influenced the uptake of a certain good/service by the customer base."
// Ours, printed from the slots below, name: "Evaluate the performance of pricing"
// Ours, printed from the slots below, definition: "Evaluate the performance of pricing, so that where pricing falls short is seen while there is still time to act. What was expected is stated by sales forecast, which activity 3.4.1.4 computes. What happened is stated by the sales order record and money summary, which activity 9.7.2.1 computes. How far apart the two are is pricing performance, which activity 3.3.3.5 computes. Why they differ is stated by nothing, because no record says why a price sold more or less than expected. What is done about it is stated by the price list record. It starts when the price list record is written. It reads the price list, sales forecast and money summary records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It computes pricing performance."
export const e3_3_3_5: Element = {
  id: "3.3.3.5", level: 4, parent: E3_3_3,
  pcf_id: 10165,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: PriceList, words: "pricing" }, {
    expected: proposed({ computed: SalesForecastComputation, from: E3_4_1_4 }, TEMPLATE_DRAFT),
    happened: proposed([{ record: SalesOrder }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    gap: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a price sold more or less than expected" }, TEMPLATE_DRAFT),
    answer: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PricingPerformance, type: "computed", place: "inside", by: PricingPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: SalesForecast, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10166, name: "Refine pricing as needed"
// APQC PCF 8.0, element 10166, definition: "Refining the pricing mechanism to create equitable prices for all products/services with the objective of maximizing the profits and/or customer uptake of these offerings. Reconcile the pricing mechanism in order to achieve equilibrium pricing. Adjust the prices for all of the organization's offerings, using the insights gleaned from examining how much profit or customer uptake is generated by the present pricing strategy."
// Ours, printed from the slots below, name: "Make each change to a price already in use"
// Ours, printed from the slots below, definition: "Make each change to a price already in use, so that a price already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by the price list record. Why it is made is stated by pricing performance, which activity 3.3.3.5 computes and competitive pricing review, which activity 3.3.3.11 computes. Whom and what it touches is stated by the price list record and the quote record. What could go wrong is stated by nothing, because no record says what could go wrong when a price moves. How it is undone is stated by the price list record. It is approved only by the decision rights record. That it took hold is shown by pricing performance, which activity 3.3.3.5 computes. It starts when the pricing performance record is written. It reads the price list, pricing performance and competitive pricing review records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_6: Element = {
  id: "3.3.3.6", level: 4, parent: E3_3_3,
  pcf_id: 10166,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: PriceList, words: "a price already in use" }, {
    from_to: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: PricingPerformanceComputation, from: E3_3_3_5 }, { computed: CompetitivePricingReviewComputation, from: E3_3_3_11 }], TEMPLATE_DRAFT),
    touches: proposed([{ record: PriceList }, { record: Quote }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a price moves" }, TEMPLATE_DRAFT),
    back: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: PricingPerformance, place: "inside" },
    { record: CompetitivePricingReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PricingStrategyDecision, source: E3_3_3 },
    { ref: DecisionRights, source: E3_3_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create equitable prices for all products / services with the objective of maximizing the profits and/or customer uptake of these offerings", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11495, name: "Implement promotional pricing programs"
// APQC PCF 8.0, element 11495, definition: "Managing schemes that offer lower pricing for a limited time as a promotional and sales incentive when launching a new product or a service."
// Ours, printed from the slots below, name: "Set the price of a product during a promotion"
// Ours, printed from the slots below, definition: "Set the price of a product during a promotion, so that customers find a product during a promotion worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the campaign record. The costs it must cover are stated by the validation pricing record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record and the campaign record. How customers answer it is seen from pricing performance, which activity 3.3.3.5 computes and promotion performance, which activity 3.3.4.6 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list, campaign, product and service offer records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_7: Element = {
  id: "3.3.3.7", level: 4, parent: E3_3_3,
  pcf_id: 11495,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "a product during a promotion" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    covers: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed([{ record: PriceList }, { record: Campaign }], TEMPLATE_DRAFT),
    worked: proposed([{ computed: PricingPerformanceComputation, from: E3_3_3_5 }, { computed: PromotionPerformanceComputation, from: E3_3_4_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PricingStrategyDecision, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11496, name: "Implement other retail pricing programs"
// APQC PCF 8.0, element 11496, definition: "Determining the optimum consumer pricing for each product or service at the point of sale, based on production and distribution costs and estimated sales volume."
// Ours, printed from the slots below, name: "Set the price of a product in a shop or an online checkout"
// Ours, printed from the slots below, definition: "Set the price of a product in a shop or an online checkout, so that customers find a product in a shop or an online checkout worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the price list record. The costs it must cover are stated by the validation pricing record and the channel record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record. How customers answer it is seen from sales forecast, which activity 3.4.1.4 computes and pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list, product and sales forecast records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_8: Element = {
  id: "3.3.3.8", level: 4, parent: E3_3_3,
  pcf_id: 11496,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "a product in a shop or an online checkout" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    covers: proposed([{ record: ValidationPricing }, { record: Channel }], TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    worked: proposed([{ computed: SalesForecastComputation, from: E3_4_1_4 }, { computed: PricingPerformanceComputation, from: E3_3_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: SalesForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PricingStrategyDecision, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11497, name: "Communicate and implement price changes"
// APQC PCF 8.0, element 11497, definition: "Assigning new prices or pricing adjustments to products or services to replace the original base prices. Update the prices in product catalogs and databases, and disseminate the information through all involved distribution and marketing channels."
// Ours, printed from the slots below, name: "Send out the communication about each price change"
// Ours, printed from the slots below, definition: "Send out the communication about each price change, so that the people each price change matters to know what they need to know, in time to use it. Whom it is for is stated by the price list record and the channel record. What it says is stated by the price change notice record. In whose name it is sent is stated by nothing, because the notice does not say in whose name it goes out. Where and when it reaches them is stated by the channel record. What it changed is seen from pricing performance, which activity 3.3.3.5 computes. It goes out only once approved by the decision rights record. It starts when the price list record is written. It reads the price list record. It is held to the pricing strategy and decision rights records. The founder performs it. It compiles price change notice."
export const e3_3_3_9: Element = {
  id: "3.3.3.9", level: 4, parent: E3_3_3,
  pcf_id: 11497,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: PriceChangeNoticeDocument, words: "each price change" }, {
    audience: proposed([{ record: PriceList }, { record: Channel }], TEMPLATE_DRAFT),
    message: proposed({ record: PriceChangeNoticeDocument }, TEMPLATE_DRAFT),
    sender: proposed({ none: "the notice does not say in whose name it goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ record: Channel }, TEMPLATE_DRAFT),
    effect: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceChangeNoticeDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: PriceList, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to replace the original base prices", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17684, name: "Achieve regulatory approval for pricing"
// APQC PCF 8.0, element 17684, definition: "Obtaining internal price approvals and governmental approvals that are required for licensed products and for products that can be reimbursed by the government."
// Ours, printed from the slots below, name: "Raise each request for approval of a price the law controls"
// Ours, printed from the slots below, definition: "Raise each request for approval of a price the law controls, so that whoever asks for approval of a price the law controls gets a fair answer in time. Who asks is stated by a regulatory approval request that activity 3.3.3.10 raises. What is asked is stated by a regulatory approval request that activity 3.3.3.10 raises and the price list record. What entitles them to it is stated by nothing, because no record says which law lets the business charge a controlled price. Who may answer it is stated by nothing, because the request does not name the authority that approves the price. By when it is answered is stated by nothing, because the request has no date by which it must be answered. The answer, and why, is stated by a regulatory approval request that activity 3.3.3.10 raises. It starts when the price list record is written. It reads the price list and product records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It raises a regulatory approval request."
export const e3_3_3_10: Element = {
  id: "3.3.3.10", level: 4, parent: E3_3_3,
  pcf_id: 17684,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: E3_3_3_10, words: "approval of a price the law controls" }, {
    asker: proposed({ request: RegulatoryApprovalRequest, raised_by: E3_3_3_10 }, TEMPLATE_DRAFT),
    asked: proposed([{ request: RegulatoryApprovalRequest, raised_by: E3_3_3_10 }, { record: PriceList }], TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says which law lets the business charge a controlled price" }, TEMPLATE_DRAFT),
    answered_by: proposed({ none: "the request does not name the authority that approves the price" }, TEMPLATE_DRAFT),
    due: proposed({ none: "the request has no date by which it must be answered" }, TEMPLATE_DRAFT),
    answer: proposed({ request: RegulatoryApprovalRequest, raised_by: E3_3_3_10 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RegulatoryApprovalRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19645, name: "Conduct competitive pricing review (online, offline etc.)"
// APQC PCF 8.0, element 19645, definition: "Analyzing competitor pricing across relevant channels and markets to understand relative price positioning, identify pricing gaps or risks, and inform pricing strategy and adjustments."
// Ours, printed from the slots below, name: "Carry out the assessment of the business's price beside competitors' prices"
// Ours, printed from the slots below, definition: "Carry out the assessment of the business's price beside competitors' prices, so that whether the business's price beside competitors' prices is good enough is known from evidence, and something is done about it. What is looked at is stated by the price list record. It is held against the competitor record. The evidence is stated by the competitor record. What was found is stated by competitive pricing review, which activity 3.3.3.11 computes. Who judges is stated by nothing, because code compares the prices and no record names who judges the result. What is done about it is stated by the price list record. It starts when the price list record is written. It reads the competitor and price list records. It is held to the pricing strategy and decision rights records. The marketing and sales agent performs it. It computes competitive pricing review."
export const e3_3_3_11: Element = {
  id: "3.3.3.11", level: 4, parent: E3_3_3,
  pcf_id: 19645,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Competitor, words: "the business's price beside competitors' prices" }, {
    of: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    against: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    found: proposed({ computed: CompetitivePricingReviewComputation, from: E3_3_3_11 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares the prices and no record names who judges the result" }, TEMPLATE_DRAFT),
    next: proposed({ record: PriceList }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CompetitivePricingReview, type: "computed", place: "inside", by: CompetitivePricingReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Competitor, place: "inside" },
    { record: PriceList, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to understand relative price positioning", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11494, name: "Determine customer segment specific pricing"
// APQC PCF 8.0, element 11494, definition: "Defining pricing approaches and price levels for specific customer segments based on value propositions, market conditions, and strategic pricing objectives."
// Ours, printed from the slots below, name: "Set the price of a product for each customer group"
// Ours, printed from the slots below, definition: "Set the price of a product for each customer group, so that customers find a product for each customer group worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the segment record and the price list record. The costs it must cover are stated by the validation pricing record. What customers compare it with is stated by the competitor record. A lower price is allowed only by the price list record. How customers answer it is seen from pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the price list, segment and validation pricing records. It is held to the pricing strategy record. The marketing and sales agent performs it. It writes the price list record."
export const e3_3_3_12: Element = {
  id: "3.3.3.12", level: 4, parent: E3_3_3,
  pcf_id: 11494,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PriceTemplate, { of: PriceList, words: "a product for each customer group" }, {
    amount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    for: proposed([{ record: Segment }, { record: PriceList }], TEMPLATE_DRAFT),
    covers: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    compared: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    discount: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    worked: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PriceList, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Segment, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PricingStrategyDecision, source: E3_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
