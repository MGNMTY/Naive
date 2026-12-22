// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2_1, E2_1_1_1, E2_1_2, E2_1_2_2, E2_1_2_3, E2_1_2_5, E2_1_2_5_1, E2_1_2_5_2, E2_1_2_5_3, E2_1_2_5_4, E2_1_2_5_5, E2_1_2_5_6, E2_1_2_5_7 } from "./handles.ts";
import { E1_4_2 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, MetricTemplate, PerformanceTemplate, PlanTemplate, ProcessTemplate, ProductTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../records/types/validation-feedback.record.ts";
import { ValidationPlan } from "../../../records/types/validation-plan.record.ts";
import { VersionScope } from "../../../records/types/version-scope.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const MoneySummaryComputation = owed("money-summary", "computation", "a computation with no module yet");
const PostLaunchReviewComputation = owed("post-launch-review", "computation", "a computation with no module yet");
const ProductPerformanceComputation = owed("product-performance", "computation", "a computation with no module yet");
const ContinueChangeOrStopDecision = owed("continue-change-or-stop", "decision", "a decision kind with no module yet", "continue, change or stop");
const PostLaunchReview = owed("post-launch-review", "record-type", "a derived record type with no module yet");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const WorkItem = owed("work-item", "record-type", "the function views name it; its schema is not built");
const LaunchRequest = owed("launch", "request", "a request kind with no module yet", "launch");
const RetireRequest = owed("retire", "request", "a request kind with no module yet", "retire");
const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ProductReviewDue = owed("product-review-due", "trigger", "a schedule with no module yet", "a product's review date falls due");
const ReleaseDeployed = owed("release-deployed", "trigger", "an event with no module yet", "a release is deployed");
const VersionPlanned = owed("version-planned", "trigger", "an event with no module yet", "a version is planned");

// APQC PCF 8.0, element 10067, name: "Manage product and service life cycle"
// APQC PCF 8.0, element 10067, definition: "Manage the introduction and withdrawal of products/services. Administer associated changes, namely measuring the performance of new solution offerings and the revision of master files in the archives."
// Ours, printed from the slots below, name: "Manage the process for taking a product from launch to retirement"
// Ours, printed from the slots below, definition: "Manage the process for taking a product from launch to retirement, so that taking a product from launch to retirement comes out the same way each time, whoever does the work. What starts it is stated by the version scope record. What it takes in is stated by the version scope record, the software release record, the validation feedback record and the support case record. The steps are stated by the process record. The rules it is held to are stated by the decision rights record and the publication policy record. What comes out is stated by the product record and the product capability record. Whether it goes right is seen from post launch review, which activity 2.1.2.5 computes. Who answers for it is stated by the process record. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the version scope, product, product capability, bug, work item, software release, validation feedback, support case, money summary, product market fit and relationship records. It is held to the decision rights and publication policy records. The products agent performs it. It writes the version scope, product and product capability records. It records the continue, change or stop decision. It raises a launch request and a request to retire. It computes post launch review."
export const e2_1_2: Element = {
  id: "2.1.2", level: 3, parent: E2_1,
  pcf_id: 10067,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "taking a product from launch to retirement" }, {
    start: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    uses: proposed([{ record: VersionScope }, { record: SoftwareRelease }, { record: ValidationFeedback }, { record: SupportCase }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: DecisionRights }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    result: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    watched: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: VersionScope, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation },
    { record: ContinueChangeOrStopDecision, type: "stored", place: "inside" },
    { record: LaunchRequest, type: "stored", place: "inside" },
    { record: RetireRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: WorkItem, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: VersionPlanned },
    { kind: "event", ref: ReleaseDeployed },
    { kind: "schedule", ref: ProductReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16824, name: "Develop plan for new product/service development and introduction/launch"
// APQC PCF 8.0, element 16824, definition: "Developing a program and managing a perspective for new product/service introduction and launch."
// Ours, printed from the slots below, name: "Write the plan for building and launching the next version of a product"
// Ours, printed from the slots below, definition: "Write the plan for building and launching the next version of a product, so that those who work on building and launching the next version of a product reach one result by a date, and each knows their part. The result it is meant to reach is stated by the version scope record. The work that gets there is stated by the version scope record and the work item record. Who does each part is stated by the work item record. By when each part is done is stated by the version scope record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by the validation plan record. Whether it is on course is seen from the work item record. It is approved only by the decision rights record. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the version scope, product, product capability, work item and bug records. It is held to the decision rights record. The products agent performs it. It writes the version scope record."
export const e2_1_2_1: Element = {
  id: "2.1.2.1", level: 4, parent: E2_1_2,
  pcf_id: 16824,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: VersionScope, words: "building and launching the next version of a product" }, {
    result: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    work: proposed([{ record: VersionScope }, { record: WorkItem }], TEMPLATE_DRAFT),
    who: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    dates: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    progress: proposed({ record: WorkItem }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: VersionScope, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: WorkItem, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10077, name: "Introduce new products/services"
// APQC PCF 8.0, element 10077, definition: "Launching revamped product/service portfolio in to the market. Introduction in to the marketplace is done by deploying effective channels for marketing, sales, delivery, and after-sales servicing. Introduce new/revised solution offerings in a concerted effort. Coordinate a cross-functional effort."
// Ours, printed from the slots below, name: "Launch each product or service in a finished version"
// Ours, printed from the slots below, definition: "Launch each product or service in a finished version, so that the customers a finished version is for get what they pay for, and the business earns from it. Which customers it is for is stated by the product record. What it does for them is stated by the product capability record. What it is made of is stated by the version scope record. What it costs them is stated by the price list record. How it reaches them is stated by the software release record and a launch request that activity 2.1.2.2 raises. Whether it is being made, sold or withdrawn is stated by the product record and the product capability record. What it earns is seen from product performance, which activity 2.1.1.1 computes. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the version scope, product, product capability and software release records. It is held to the decision rights and publication policy records. The products agent performs it. It writes the product capability, product and version scope records. It raises a launch request."
export const e2_1_2_2: Element = {
  id: "2.1.2.2", level: 4, parent: E2_1_2,
  pcf_id: 10077,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("launch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProductTemplate, { of: VersionScope, words: "a finished version" }, {
    for: proposed({ record: Product }, TEMPLATE_DRAFT),
    benefit: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    made_of: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    price: proposed({ record: PriceList }, TEMPLATE_DRAFT),
    delivered: proposed([{ record: SoftwareRelease }, { request: LaunchRequest, raised_by: E2_1_2_2 }], TEMPLATE_DRAFT),
    stage: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    earns: proposed({ computed: ProductPerformanceComputation, from: E2_1_1_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: VersionScope, type: "stored", place: "inside" },
    { record: LaunchRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E2_1_2 },
    { ref: PublicationPolicy, source: E2_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10078, name: "Retire outdated products/services"
// APQC PCF 8.0, element 10078, definition: "Removing nonconforming products and services. Withdraw those products/services that do not conform to market realities and are not positioned to take advantage of prevailing opportunities. Coordinate with processing/delivery teams within the organization and key stakeholders in the supply chain. Create mechanisms for continued after-sales servicing, as well as deploy effective public relations efforts in order to preserve the image and goodwill of the organization through the process."
// Ours, printed from the slots below, name: "Run the process for taking an outdated product off sale"
// Ours, printed from the slots below, definition: "Run the process for taking an outdated product off sale, so that taking an outdated product off sale comes out the same way each time, whoever does the work. What starts it is stated by the continue, change or stop decision. What it takes in is stated by the product record, the product capability record and the relationship record. The steps are stated by the process record. The rules it is held to are stated by the decision rights record. What comes out is stated by the product record and a request to retire that activity 2.1.2.3 raises. Whether it goes right is seen from the support case record. Who answers for it is stated by the process record. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the product, product capability, continue, change or stop and relationship records. It is held to the decision rights record. The products agent performs it. It writes the product capability and product records. It raises a request to retire."
export const e2_1_2_3: Element = {
  id: "2.1.2.3", level: 4, parent: E2_1_2,
  pcf_id: 10078,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "taking an outdated product off sale" }, {
    start: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Product }, { record: ProductCapability }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed([{ record: Product }, { request: RetireRequest, raised_by: E2_1_2_3 }], TEMPLATE_DRAFT),
    watched: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: RetireRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ContinueChangeOrStopDecision, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E2_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("preserve the image", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10079, name: "Identify and refine performance indicators"
// APQC PCF 8.0, element 10079, definition: "Attuning the performance measures of products/services to better reflect the revamped portfolio of solution offerings. Revise the parameters used to measure performance, apropos the organization's product/service offerings. (Modify these standards in consideration of the changes made to the portfolio by Introduce new products/services [10077] and Retire outdated products/services [10078].)"
// Ours, printed from the slots below, name: "Choose and refine each metric of a product on sale"
// Ours, printed from the slots below, definition: "Choose and refine each metric of a product on sale, so that how a product on sale is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the product record and the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the product capability record is written. It reads the product and product capability records. It is held to the decision rights and publication policy records. The products agent performs it. It writes the product record."
export const e2_1_2_4: Element = {
  id: "2.1.2.4", level: 4, parent: E2_1_2,
  pcf_id: 10079,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("choose and refine", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Product, words: "a product on sale" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Product }, { record: Metric }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to better reflect the revamped portfolio of solution offerings", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11423, name: "Conduct post launch review"
// APQC PCF 8.0, element 11423, definition: "Learning from either a test or a full production run within the consumer market. Companies use this as an opportunity to both test and react to new products, ideas, or innovations based on the initial reaction of consumers on an individual level. Within this process, analytics are used to determine the relative success of a new product offering. Within this process, companies will launch key analytics to test a products acceptance. They will also review market performance and compare to similar products and against the business case or the financial plan. Companies can also measure the effectiveness of their supply chain network, and can apply what is learned from the post launch review to other new products, processes, and procedures to ensure and enhance the product quality."
// Ours, printed from the slots below, name: "Review the performance of a newly launched product"
// Ours, printed from the slots below, definition: "Review the performance of a newly launched product, so that where a newly launched product falls short is seen while there is still time to act. What was expected is stated by the product record and the version scope record. What happened is stated by post launch review, which activity 2.1.2.5 computes. How far apart the two are is post launch review, which activity 2.1.2.5 computes. Why they differ is stated by the bug record, the validation feedback record and the support case record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the version scope, product, work item, bug, software release, validation feedback, support case, money summary and product market fit records. It is held to the decision rights record. The products agent performs it. It records the continue, change or stop decision. It computes post launch review."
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
    { record: WorkItem, place: "inside" },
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

// APQC PCF 8.0, element 11425, name: "Review effectiveness of supply chain and distribution network"
// APQC PCF 8.0, element 11425, definition: "Determining the performance of supply chain to all departments and logistics from input to shop floor. Seeking performance reviews at each intersection and communication channels. Review effectiveness of supply chain and distribution to check if it is meeting the demands of the various groups and organizations that are concerned with its activities (groups might include customers, partners, suppliers, and vendors)."
// Ours, printed from the slots below, name: "Review the performance of the delivery of a new product to its customers"
// Ours, printed from the slots below, definition: "Review the performance of the delivery of a new product to its customers, so that where the delivery of a new product to its customers falls short is seen while there is still time to act. What was expected is stated by the version scope record. What happened is stated by the software release record. How far apart the two are is post launch review, which task 2.1.2.5.3 computes. Why they differ is stated by the support case record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the version scope, software release and support case records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_3: Element = {
  id: "2.1.2.5.3", level: 5, parent: E2_1_2_5,
  pcf_id: 11425,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: SoftwareRelease, words: "the delivery of a new product to its customers" }, {
    expected: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    happened: proposed({ record: SoftwareRelease }, TEMPLATE_DRAFT),
    gap: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_3 }, TEMPLATE_DRAFT),
    causes: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    answer: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19647, name: "Apply data and analytics to review supply chain methodologies"
// APQC PCF 8.0, element 19647, definition: "Collecting and examining raw data with the purpose of drawing conclusions about that information and correlate gaps and efficiencies to the existing supply chain channels. Apply the information to make better business decisions to the related supply chain methodologies to meet efficiency."
// Ours, printed from the slots below, name: "Carry out the assessment of the method used to supply and deliver a product"
// Ours, printed from the slots below, definition: "Carry out the assessment of the method used to supply and deliver a product, so that whether the method used to supply and deliver a product is good enough is known from evidence, and something is done about it. What is looked at is stated by the process record. It is held against nothing, because no record says how fast or how cheaply a product must be supplied. The evidence is stated by the software release record and the support case record. What was found is stated by post launch review, which task 2.1.2.5.4 computes. Who judges is stated by the decision rights record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the software release and support case records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_4: Element = {
  id: "2.1.2.5.4", level: 5, parent: E2_1_2_5,
  pcf_id: 19647,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Process, words: "the method used to supply and deliver a product" }, {
    of: proposed({ record: Process }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how fast or how cheaply a product must be supplied" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SoftwareRelease }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to review supply chain methodologies", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 11428, name: "Conduct new product development process assessment"
// APQC PCF 8.0, element 11428, definition: "Analyzing the steps involved in the development of new product, its effect on existing product, resources, and functions related to the development of the new product until its sale in the competitive market place."
// Ours, printed from the slots below, name: "Carry out the assessment of the way a new product was developed"
// Ours, printed from the slots below, definition: "Carry out the assessment of the way a new product was developed, so that whether the way a new product was developed is good enough is known from evidence, and something is done about it. What is looked at is stated by the work item record and the software release record. It is held against the version scope record. The evidence is stated by the work item record, the bug record and the software release record. What was found is stated by post launch review, which task 2.1.2.5.7 computes. Who judges is stated by the decision rights record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the version scope, work item, bug and software release records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_7: Element = {
  id: "2.1.2.5.7", level: 5, parent: E2_1_2_5,
  pcf_id: 11428,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.67), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: VersionScope, words: "the way a new product was developed" }, {
    of: proposed([{ record: WorkItem }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    against: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: WorkItem }, { record: Bug }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    found: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_7 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: WorkItem, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
