import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_1 } from "../../../../handles.ts";
import { CustomerJourney } from "../../../../../../records/types/customer-journey.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Role } from "../../../../../../records/types/role.record.ts";
import { ValidationFeedback } from "../../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 19962, name: "Assess customer experience across touchpoints"
// APQC PCF 8.0, element 19962, definition: "Evaluating customer experiences, expectations, and suggestions in both liked and disliked areas of the product or services. Analyze all modes of communication, human and physical interactions, or customers’ experience during the relationship lifecycle with your organization. Evaluate the gaps/further development/alterations to the existing product/service to attain better customer response."
// Ours, printed from the slots below, name: "Carry out the assessment of each place where customers meet the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of each place where customers meet the business, so that whether each place where customers meet the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer experience strategy record. It is held against the stakeholder profile record and the validation problem record. The evidence is stated by the validation interview record, the validation feedback record and the product record. What was found is stated by the customer experience strategy record. Who judges is stated by the role record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the validation interview, validation feedback and product records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1_2: Element = {
  id: "1.2.8.1.2", level: 5, parent: E1_2_8_1,
  pcf_id: 19962,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerJourney, words: "each place where customers meet the business" }, {
    of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    against: proposed([{ record: StakeholderProfile }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
