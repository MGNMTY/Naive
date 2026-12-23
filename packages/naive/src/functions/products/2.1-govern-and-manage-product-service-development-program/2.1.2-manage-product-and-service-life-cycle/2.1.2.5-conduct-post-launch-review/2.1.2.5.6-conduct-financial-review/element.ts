import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_2_5, E2_1_2_5_6 } from "../../../../handles.ts";
import { ContinueChangeOrStopDecision, MoneySummaryComputation, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 11427, name: "Conduct financial review"
// APQC PCF 8.0, element 11427, definition: "Evaluating organization's financial reports and financial reporting processes. Review and document the ROI catered by the product/service delivery to the customer in the market."
// Ours, printed from the slots below, name: "Carry out the assessment of what a new product has earned for what it cost"
// Ours, printed from the slots below, definition: "Carry out the assessment of what a new product has earned for what it cost, so that whether what a new product has earned for what it cost is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the product record and the budget record. The evidence is stated by money summary, which activity 9.7.2.1 computes. What was found is stated by post launch review, which task 2.1.2.5.6 computes. Who judges is stated by the decision rights record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the product and money summary records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_6: Element = {
  id: "2.1.2.5.6", level: 5, parent: E2_1_2_5,
  pcf_id: 11427,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "what a new product has earned for what it cost" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed([{ record: Product }, { record: Budget }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: MoneySummaryComputation }, TEMPLATE_DRAFT),
    found: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_6 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
