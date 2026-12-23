import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_2_5, E2_1_2_5_2 } from "../../../../handles.ts";
import { ContinueChangeOrStopDecision, MoneySummaryComputation, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { MarketAnalysis } from "../../../../../../records/types/market-analysis.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { ValidationFeedback } from "../../../../../../records/types/validation-feedback.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11424, name: "Review market performance"
// APQC PCF 8.0, element 11424, definition: "Conducting customer and market analysis to review progress and identify opportunities for increasing market position. Track and review product/service response through sales reports, website statistics, direct response from customers, and survey reports."
// Ours, printed from the slots below, name: "Review the performance of a new product in its market"
// Ours, printed from the slots below, definition: "Review the performance of a new product in its market, so that where a new product in its market falls short is seen while there is still time to act. What was expected is stated by the product record and the market analysis record. What happened is stated by the product market fit record and money summary, which activity 9.7.2.1 computes. How far apart the two are is post launch review, which task 2.1.2.5.2 computes. Why they differ is stated by the validation feedback record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the product, validation feedback, money summary and product market fit records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_2: Element = {
  id: "2.1.2.5.2", level: 5, parent: E2_1_2_5,
  pcf_id: 11424,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Product, words: "a new product in its market" }, {
    expected: proposed([{ record: Product }, { record: MarketAnalysis }], TEMPLATE_DRAFT),
    happened: proposed([{ record: ProductMarketFit }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    gap: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_2 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to review progress and identify opportunities for increasing market position", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
