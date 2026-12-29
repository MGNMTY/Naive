import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_2_5, E2_1_2_5_7 } from "../../../../handles.ts";
import { ContinueChangeOrStopDecision, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { SoftwareRelease } from "../../../../../../records/types/software-release.record.ts";
import { VersionScope } from "../../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 11428, name: "Conduct new product development process assessment"
// APQC PCF 8.0, element 11428, definition: "Analyzing the steps involved in the development of new product, its effect on existing product, resources, and functions related to the development of the new product until its sale in the competitive market place."
// Ours, printed from the slots below, name: "Carry out the assessment of the way a new product was developed"
// Ours, printed from the slots below, definition: "Carry out the assessment of the way a new product was developed, so that whether the way a new product was developed is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record and the software release record. It is held against the version scope record. The evidence is stated by the project record, the bug record and the software release record. What was found is stated by post launch review, which task 2.1.2.5.7 computes. Who judges is stated by the decision rights record. What is done about it is stated by the continue, change or stop decision. It starts when the version scope record is written or the product record is written. It reads the version scope, project, bug and software release records. It is held to the decision rights record. The products agent performs it. It computes post launch review."
export const e2_1_2_5_7: Element = {
  id: "2.1.2.5.7", level: 5, parent: E2_1_2_5,
  pcf_id: 11428,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.67), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: VersionScope, words: "the way a new product was developed" }, {
    of: proposed([{ record: Project }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    against: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Bug }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    found: proposed({ computed: PostLaunchReviewComputation, from: E2_1_2_5_7 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ContinueChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PostLaunchReview, type: "computed", place: "inside", by: PostLaunchReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VersionScope, place: "inside" },
    { record: Project, place: "inside" },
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
