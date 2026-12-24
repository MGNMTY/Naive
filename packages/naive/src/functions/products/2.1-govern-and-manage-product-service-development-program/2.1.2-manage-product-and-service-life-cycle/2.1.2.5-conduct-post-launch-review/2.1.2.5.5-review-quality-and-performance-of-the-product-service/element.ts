import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_2_5, E2_1_2_5_5 } from "../../../../handles.ts";
import { ContinueChangeOrStopDecision, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 11426, name: "Review quality and performance of the product/service"
// APQC PCF 8.0, element 11426, definition: "Identifying the quality and performance of the product/service delivered to customers. Analyze data from the customer feedback, audits, measures of customer satisfaction (such as product quality complaints and recalls), and organizational policies on delivery."
// Ours, printed from the slots below, name: "Carry out the assessment of a new product's quality once customers have it"
// Ours, printed from the slots below, definition: "Carry out the assessment of a new product's quality once customers have it, so that whether a new product's quality once customers have it is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record. It is held against the product record and the requirement record. The evidence is stated by the validation feedback record, the support case record and the bug record. What was found is stated by post launch review, which task 2.1.2.5.5 computes. Who judges is stated by the decision rights record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the product, bug, support case and validation feedback records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_5: Element = {
  id: "2.1.2.5.5", level: 5, parent: E2_1_2_5,
  pcf_id: 11426,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Product, words: "a new product's quality once customers have it" }, {
    of: proposed({ record: Product }, TEMPLATE_DRAFT),
    against: proposed([{ record: Product }, { record: Requirement }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationFeedback }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    found: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
