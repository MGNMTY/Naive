import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CustomerExperience } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_2 } from "../../../../handles.ts";
import { CustomerJourney } from "../../../../../../records/types/customer-journey.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { ValidationInterview } from "../../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 19965, name: "Create customer journey maps"
// APQC PCF 8.0, element 19965, definition: "Creating a story of the customer's experience: from initial contact, through the process of engagement and into a long-term relationship. The goal is to teach organization about the customer."
// Ours, printed from the slots below, name: "Map the customer experience of buyers from first contact to long after the sale"
// Ours, printed from the slots below, definition: "Map the customer experience of buyers from first contact to long after the sale, so that buyers from first contact to long after the sale find dealing with the business easy, and come back. The one it belongs to is stated by the customer experience strategy record and the stakeholder profile record. What they go through is stated by the customer experience strategy record. How it goes for them is seen from the validation interview record. Where it fails them is stated by the customer experience strategy record. What the business does behind each stage is stated by the product record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, stakeholder profile, validation interview and product records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_2: Element = {
  id: "1.2.8.2.2", level: 5, parent: E1_2_8_2,
  pcf_id: 19965,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("map", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CustomerExperience, { of: CustomerJourney, words: "buyers from first contact to long after the sale" }, {
    who: proposed([{ record: CustomerExperienceStrategy }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    stages: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    feels: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    breaks: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    behind: proposed({ record: Product }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to teach organization about the customer", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
