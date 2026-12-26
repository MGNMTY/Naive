import { E3_2_3, E3_3_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PricingAnalysis, PricingPerformanceComputation, PricingStrategyDecision } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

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
  outputs: proposed([
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: PricingStrategyDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: PricingAnalysis, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
