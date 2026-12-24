import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_8 } from "../../../handles.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 19960, name: "Assess customer experience"
// APQC PCF 8.0, element 19960, definition: "Measuring customer feedback in regard to product and services effectiveness based on overall satisfaction. The data to be analyzed is collected through surveys, customer responses, and feedback based on the delivered products/services."
// Ours, printed from the slots below, name: "Carry out the assessment of how customers experience the business today"
// Ours, printed from the slots below, definition: "Carry out the assessment of how customers experience the business today, so that whether how customers experience the business today is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the marketing brand record. It is held against the stakeholder profile record. The evidence is stated by the validation interview record, the validation feedback record and the bug record. What was found is stated by the customer experience strategy record. Who judges is stated by the role record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation interview, validation feedback, product, bug and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1: Element = {
  id: "1.2.8.1", level: 4, parent: E1_2_8,
  pcf_id: 19960,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerExperienceStrategy, words: "how customers experience the business today" }, {
    of: proposed([{ record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    against: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }, { record: Bug }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
