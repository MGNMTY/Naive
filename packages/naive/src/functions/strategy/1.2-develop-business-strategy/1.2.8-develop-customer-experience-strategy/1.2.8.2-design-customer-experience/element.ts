import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CustomerExperience } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_8 } from "../../../handles.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 19964, name: "Design customer experience"
// APQC PCF 8.0, element 19964, definition: "Creating a design of how customers interact with the business by analyzing data captured through various customer interaction and customer involvement. These will be captured through various channels such as customer satisfaction surveys, feedback forms, product reviews, targeted studies, observational studies, or voice of customer research."
// Ours, printed from the slots below, name: "Design the customer experience of all customers"
// Ours, printed from the slots below, definition: "Design the customer experience of all customers, so that all customers find dealing with the business easy, and come back. The one it belongs to is stated by the stakeholder profile record. What they go through is stated by the customer experience strategy record. How it goes for them is seen from the validation interview record and the validation feedback record. Where it fails them is stated by the customer experience strategy record. What the business does behind each stage is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, stakeholder profile, validation problem, validation interview, validation feedback, product and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2: Element = {
  id: "1.2.8.2", level: 4, parent: E1_2_8,
  pcf_id: 19964,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CustomerExperience, { of: CustomerExperienceStrategy, words: "all customers" }, {
    who: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    feels: proposed([{ record: ValidationInterview }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    behind: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
