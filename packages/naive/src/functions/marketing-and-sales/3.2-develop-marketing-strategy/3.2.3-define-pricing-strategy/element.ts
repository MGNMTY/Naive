import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_3 } from "../../../assets/handles.ts";
import { E3_2, E3_3_3, E3_3_3_5, E3_5_2, E3_5_4, E3_5_6, E3_5_7, E3_5_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PricingAnalysis, PricingAnalysisComputation, PricingPerformanceComputation, ProductAdded } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { BusinessModel } from "../../../../records/types/business-model.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { ValueProposition } from "../../../../records/types/value-proposition.record.ts";

const ValidationPricingAccepted = owed("validation-pricing-accepted", "trigger", "an event with no module yet", "validation pricing is accepted");
const OfferAdded = owed("offer-added", "trigger", "an event with no module yet", "an offer is added");
const CostsCrossedLine = owed("costs-crossed-line", "trigger", "an event with no module yet", "costs move past a line");

// APQC PCF 8.0, element 10123, name: "Define pricing strategy"
// APQC PCF 8.0, element 10123, definition: "Creating a pricing strategy and mechanism that aligns with the benefits of the products/services, as perceived by customers. Chart a strategic course and a methodology that can guide the pricing of products/services. Draw heavily from the customer value proposition and balance the expectations of different divisions inside the organization, while delivering the maximum ROI."
// Ours, printed from the slots below, name: "Define the strategy for pricing"
// Ours, printed from the slots below, definition: "Define the strategy for pricing, so that the separate choices about pricing pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the competitor record. The approach chosen is stated by the decision record. What it chooses not to do is stated by the decision record. Why it should work is stated by the validation pricing record. Whether it works is seen from pricing performance, which activity 3.3.3.5 computes. It is settled, and changed, only by the decision rights record. It starts when validation pricing is accepted, a product is added, an offer is added or costs move past a line. It reads the validation pricing, product, service offer, competitor, segment, business model, money summary, goal, price list and value proposition records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the decision record record. It computes pricing analysis."
export const e3_2_3: Element = {
  id: "3.2.3", level: 3, parent: E3_2,
  pcf_id: 10123,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: PriceList, words: "pricing" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Competitor }, TEMPLATE_DRAFT),
    approach: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
    grounds: proposed({ record: ValidationPricing }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PricingPerformanceComputation, from: E3_3_3_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PricingAnalysis, type: "computed", place: "inside", by: PricingAnalysisComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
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
    { record: Goal, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: ValueProposition, place: "inside" },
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
