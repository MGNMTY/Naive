import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_1_2_5, E2_1_2_5_4 } from "../../../../handles.ts";
import { ContinueChangeOrStopDecision, PostLaunchReview, PostLaunchReviewComputation, ProductsAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../../../../records/types/support-case.record.ts";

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
