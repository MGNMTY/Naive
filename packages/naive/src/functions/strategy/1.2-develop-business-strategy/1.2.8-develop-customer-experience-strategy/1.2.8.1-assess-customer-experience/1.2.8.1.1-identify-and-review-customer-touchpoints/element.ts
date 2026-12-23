import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_1 } from "../../../../handles.ts";
import { CustomerJourney } from "../../../../../../records/types/customer-journey.record.ts";
import { MarketingBrand } from "../../../../../../records/types/marketing-brand.record.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { ValidationInterview } from "../../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 19961, name: "Identify and review customer touchpoints"
// APQC PCF 8.0, element 19961, definition: "Creating methods to gauge customer experiences, expectations, and suggestions. Review both liked and disliked areas of product/services to be delivered. Evaluate touchpoints based on the nature of product/service in the market e.g., billboards, web sites, direct mail, service calls, etc."
// Ours, printed from the slots below, name: "Gather the information about the places where customers meet the business"
// Ours, printed from the slots below, definition: "Gather the information about the places where customers meet the business, so that anyone who may see it can rely on what is on record about the places where customers meet the business. What it says is stated by the customer experience strategy record. Where it comes from is stated by the validation interview record, the stakeholder profile record, the product record and the marketing brand record. What it is used for is stated by the customer experience strategy record. That it is right is shown by the validation interview record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long the list of places is kept. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation interview, product and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_1_1: Element = {
  id: "1.2.8.1.1", level: 5, parent: E1_2_8_1,
  pcf_id: 19961,
  verb: { generic: proposed("combine", TEMPLATE_DRAFT), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: CustomerJourney, words: "the places where customers meet the business" }, {
    holds: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    source: proposed([{ record: ValidationInterview }, { record: StakeholderProfile }, { record: Product }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    correct: proposed({ record: ValidationInterview }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the list of places is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to gauge customer experiences , expectations , and suggestions", DEFINITION_CUE, 0.88),
  arrows: derived(readersOfWhatItWrites),
};
