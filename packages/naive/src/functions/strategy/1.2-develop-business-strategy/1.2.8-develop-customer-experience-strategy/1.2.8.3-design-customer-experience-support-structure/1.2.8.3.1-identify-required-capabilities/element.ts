import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_3 } from "../../../../handles.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 19972, name: "Identify required capabilities"
// APQC PCF 8.0, element 19972, definition: "Determining the necessary skills and competencies required to efficiently collect customer experiences through the support structure."
// Ours, printed from the slots below, name: "Identify the capability for giving customers the planned experience"
// Ours, printed from the slots below, definition: "Identify the capability for giving customers the planned experience, so that the business can do what giving customers the planned experience asks of it when it is needed. What it lets the business do is stated by the product capability record. How well it can do it today is stated by the product capability record. How well it needs to is stated by the customer experience strategy record. It rests on the team plan record. What the shortfall costs is stated by nothing, because no record says what a missing ability costs the business. Who answers for it is stated by the product capability record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy and product capability records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_3_1: Element = {
  id: "1.2.8.3.1", level: 5, parent: E1_2_8_3,
  pcf_id: 19972,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ProductCapability, words: "giving customers the planned experience" }, {
    does: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    level: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    needed: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what a missing ability costs the business" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
