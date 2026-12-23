import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_2_5, E2_1_2_5_1 } from "../../../../handles.ts";
import { ContinueChangeOrStopDecision, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { ValidationFeedback } from "../../../../../../records/types/validation-feedback.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19646, name: "Carry out post launch analytics to test the acceptability in the market"
// APQC PCF 8.0, element 19646, definition: "Measuring the performance of marketing once the product/services are launched. This broadly covers measuring user engagement and product's/service's performance in the market."
// Ours, printed from the slots below, name: "Carry out the assessment of customers' acceptance of a new product"
// Ours, printed from the slots below, definition: "Carry out the assessment of customers' acceptance of a new product, so that whether customers' acceptance of a new product is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the product record. The evidence is stated by the validation feedback record and the product market fit record. What was found is stated by post launch review, which task 2.1.2.5.1 computes. Who judges is stated by the decision rights record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the product, validation feedback and product market fit records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_1: Element = {
  id: "2.1.2.5.1", level: 5, parent: E2_1_2_5,
  pcf_id: 19646,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValidationFeedback, words: "customers' acceptance of a new product" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed({ record: Product }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationFeedback }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    found: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to test the acceptability in the market", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
