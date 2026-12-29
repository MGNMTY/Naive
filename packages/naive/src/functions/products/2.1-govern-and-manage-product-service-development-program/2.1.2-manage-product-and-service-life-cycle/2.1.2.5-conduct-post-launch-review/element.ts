import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_2, E2_1_2_5 } from "../../../handles.ts";
import { ContinueChangeOrStopDecision, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { SoftwareRelease } from "../../../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 11423, name: "Conduct post launch review"
// APQC PCF 8.0, element 11423, definition: "Learning from either a test or a full production run within the consumer market. Companies use this as an opportunity to both test and react to new products, ideas, or innovations based on the initial reaction of consumers on an individual level. Within this process, analytics are used to determine the relative success of a new product offering. Within this process, companies will launch key analytics to test a products acceptance. They will also review market performance and compare to similar products and against the business case or the financial plan. Companies can also measure the effectiveness of their supply chain network, and can apply what is learned from the post launch review to other new products, processes, and procedures to ensure and enhance the product quality."
// Ours, printed from the slots below, name: "Review the performance of a newly launched product"
// Ours, printed from the slots below, definition: "Review the performance of a newly launched product, so that where a newly launched product falls short is seen while there is still time to act. What was expected is stated by the product record and the version scope record. What happened is stated by post launch review, which activity 2.1.2.5 computes. How far apart the two are is post launch review, which activity 2.1.2.5 computes. Why they differ is stated by the bug record, the validation feedback record and the support case record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the version scope, product, project, bug, software release, validation feedback, support case, money summary and product market fit records. It is held to the decision rights record. The products agent performs it. It records the continue, change or stop decision. It computes post launch review."
export const e2_1_2_5: Element = {
  id: "2.1.2.5", level: 4, parent: E2_1_2,
  pcf_id: 11423,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.62), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: VersionScope, words: "a newly launched product" }, {
    expected: proposed([{ record: Product }, { record: VersionScope }], TEMPLATE_DRAFT),
    happened: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5 }, TEMPLATE_DRAFT),
    gap: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: Bug }, { record: ValidationFeedback }, { record: SupportCase }], TEMPLATE_DRAFT),
    answer: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation },
    { record: ContinueChangeOrStopDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Product, place: "inside" },
    { record: Project, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure and enhance the product quality", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
