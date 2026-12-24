import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, Founder } from "../../../../../shared/owed.ts";
import { E1_2_8_2 } from "../../../../handles.ts";
import { ValidationFeedback } from "../../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 19968, name: "Validate with customers"
// APQC PCF 8.0, element 19968, definition: "Creating a process to validate the sales process and the assumptions that underpin the business model. Understand if the products/services have a repeatable, scalable business model around that product."
// Ours, printed from the slots below, name: "Carry out the assessment of what customers make of the planned experience"
// Ours, printed from the slots below, definition: "Carry out the assessment of what customers make of the planned experience, so that whether what customers make of the planned experience is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer experience strategy record. It is held against the validation interview record. The evidence is stated by the validation interview record and the validation feedback record. What was found is stated by the customer experience strategy record. Who judges is stated by the validation interview record and the validation feedback record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, validation interview and validation feedback records. The founder performs it. It writes the customer experience strategy record."
export const e1_2_8_2_5: Element = {
  id: "1.2.8.2.5", level: 5, parent: E1_2_8_2,
  pcf_id: 19968,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerExperienceStrategy, words: "what customers make of the planned experience" }, {
    of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    against: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to validate the sales process and the assumptions that underpin the business model", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
