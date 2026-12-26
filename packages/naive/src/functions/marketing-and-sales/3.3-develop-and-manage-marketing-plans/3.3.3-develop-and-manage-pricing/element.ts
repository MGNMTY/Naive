import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_3 } from "../../../assets/handles.ts";
import { E3, E3_3, E3_3_3_11, E3_3_3_5, E3_5_6, E3_5_8 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PriceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CompetitivePricingReview, CompetitivePricingReviewComputation, MarketingAndSalesAgent, PriceChangeNoticeDocument, PricingPerformance, PricingPerformanceComputation, RegulatoryApprovalRequest, SalesForecast } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";

const PricingStrategyDecided = owed("pricing-strategy-decided", "trigger", "an event with no module yet", "the pricing strategy decision is taken");
const PricingPerformanceCrossedLine = owed("pricing-performance-crossed-line", "trigger", "an event with no module yet", "pricing performance crosses a line");

// APQC PCF 8.0, element 20593, name: "Develop and manage pricing"
// APQC PCF 8.0, element 20593, definition: "Determining and maintaining a pricing mechanism based on forecasted sales and that enables a pricing equilibrium for the lifecycles of products/services. Create a pricing mechanism, factoring in attributes relating to the market, customers, sales, and the cost of production. Implement this pricing mechanism over all products/services. Analyze its performance, and adjust accordingly."
// Ours, printed from the slots below, name: "Set and manage the price of everything the business sells"
// Ours, printed from the slots below, definition: "Set and manage the price of everything the business sells, so that customers find everything the business sells worth paying for, and the business earns enough to keep offering it. How much, and for what unit, is stated by the price list record. Which customers it holds for is stated by the segment record. The costs it must cover are stated by the validation pricing record. What customers compare it with is stated by the competitor record and competitive pricing review, which activity 3.3.3.11 computes. A lower price is allowed only by the price list record and the decision rights record. How customers answer it is seen from pricing performance, which activity 3.3.3.5 computes. It starts when the pricing strategy decision is taken or pricing performance crosses a line. It reads the product, service offer, validation pricing, competitor, segment, campaign, sales forecast, money summary and sales order records. It is held to the decision record and decision rights records. The marketing and sales agent performs it. It writes the price list, interaction and request records. It raises a regulatory approval request. It computes pricing performance and competitive pricing review. It compiles price change notice."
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
    { record: Interaction, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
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
    { record: SalesOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRecord, source: E3 },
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
