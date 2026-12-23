import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";

// APQC PCF 8.0, element 16813, name: "Develop user experience design specifications"
// APQC PCF 8.0, element 16813, definition: "Determining the usability and user experience of products and the business impact it creates."
// Ours, printed from the slots below, name: "Write the design of what a customer sees and does in a product"
// Ours, printed from the slots below, definition: "Write the design of what a customer sees and does in a product, so that whoever makes what a customer sees and does in a product knows what to make, and it does what it is for once made. What it must do is stated by the requirement record and the stakeholder profile record. Its parts, and how they fit, are stated by the product capability record and the marketing design system record. How it behaves in use is stated by the product capability record. What it must stay within is stated by the marketing design system record. Why this was chosen is stated by the marketing design system record. That it works is shown by the validation feedback record. It is approved only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability, requirement, marketing design system and stakeholder profile records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_4: Element = {
  id: "2.3.1.4", level: 4, parent: E2_3_1,
  pcf_id: 16813,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "what a customer sees and does in a product" }, {
    does: proposed([{ record: Requirement }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    made_of: proposed([{ record: ProductCapability }, { record: MarketingDesignSystem }], TEMPLATE_DRAFT),
    behaves: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    limits: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    why: proposed({ record: MarketingDesignSystem }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ValidationFeedback }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: MarketingDesignSystem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Requirement, source: E2_3_1 },
    { ref: DecisionRights, source: E2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
