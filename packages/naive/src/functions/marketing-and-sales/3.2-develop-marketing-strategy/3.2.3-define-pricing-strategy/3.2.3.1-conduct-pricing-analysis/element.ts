import { E3_2_3, E3_2_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, MoneySummaryComputation, PricingAnalysis, PricingAnalysisComputation } from "../../../../shared/owed.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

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
    next: proposed({ record: DecisionRecord }, TEMPLATE_DRAFT),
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
