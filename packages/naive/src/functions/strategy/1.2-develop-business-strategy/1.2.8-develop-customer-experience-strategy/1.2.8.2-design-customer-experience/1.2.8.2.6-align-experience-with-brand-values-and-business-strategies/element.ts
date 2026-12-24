import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, LongTermStrategy, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_2 } from "../../../../handles.ts";
import { MarketingBrand } from "../../../../../../records/types/marketing-brand.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Role } from "../../../../../../records/types/role.record.ts";

// APQC PCF 8.0, element 19969, name: "Align experience with brand values and business strategies"
// APQC PCF 8.0, element 19969, definition: "Aligning and defining a relevant, differentiated, and credible value proposition for the brand. Align experience to ensure that the product and service quality is consistent with brand promise and business strategies."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between the planned experience, the brand and the strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between the planned experience, the brand and the strategy, so that whether the fit between the planned experience, the brand and the strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the customer experience strategy record. It is held against the marketing brand record and the long term strategy record. The evidence is stated by the product record and the marketing brand record. What was found is stated by the customer experience strategy record. Who judges is stated by the role record. What is done about it is stated by the customer experience strategy record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy, product and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_6: Element = {
  id: "1.2.8.2.6", level: 5, parent: E1_2_8_2,
  pcf_id: 19969,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.6), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CustomerExperienceStrategy, words: "the fit between the planned experience, the brand and the strategy" }, {
    of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    against: proposed([{ record: MarketingBrand }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    found: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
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
