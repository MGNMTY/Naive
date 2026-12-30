import { BUSINESS } from "../../../../core/element-id.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1, E2_1_2_5 } from "../../handles.ts";
import { ContinueChangeOrStopDecision, LaunchRequest, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent, ReleaseDeployed, RetireRequest } from "../../../shared/owed.ts";
import { E1_4_2 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { VersionScope } from "../../../../records/types/version-scope.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const VersionPlanned = owed("version-planned", "trigger", "an event with no module yet", "a version is planned");
const ProductReviewDue = owed("product-review-due", "trigger", "a schedule with no module yet", "a product's review date falls due");

// APQC PCF 8.0, element 10067, name: "Manage product and service life cycle"
// APQC PCF 8.0, element 10067, definition: "Manage the introduction and withdrawal of products/services. Administer associated changes, namely measuring the performance of new solution offerings and the revision of master files in the archives."
// Ours, printed from the slots below, name: "Manage the process for taking a product from launch to retirement"
// Ours, printed from the slots below, definition: "Manage the process for taking a product from launch to retirement, so that taking a product from launch to retirement comes out the same way each time, whoever does the work. What starts it is stated by the version scope record. What it takes in is stated by the version scope record, the software release record, the validation feedback record and the support case record. The steps are stated by the process record. The rules it is held to are stated by the decision rights record and the publication policy record. What comes out is stated by the product record and the product capability record. Whether it goes right is seen from post launch review, which activity 2.1.2.5 computes. Who answers for it is stated by the process record. It starts when a version is planned, a release is deployed or a product's review date falls due. It reads the version scope, product, product capability, bug, project, software release, validation feedback, support case, money summary, product market fit and relationship records. It is held to the decision rights and publication policy records. The products agent performs it. It writes the version scope, product and product capability records. It records the continue, change or stop decision. It raises a launch request and a request to retire. It computes post launch review."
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
    { record: Project, place: "inside" },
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
