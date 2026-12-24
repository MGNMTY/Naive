import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_2 } from "../../../../handles.ts";
import { Role } from "../../../../../../records/types/role.record.ts";
import { ValidationInterview } from "../../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 16612, name: "Define and manage personas"
// APQC PCF 8.0, element 16612, definition: "Identifying a set of characteristics that define the demographic and behavioral patterns of the customer. Further, use persona scoring to design your marketing strategies around personas, and measure and optimize your interactions with the contacts classified by a certain persona."
// Ours, printed from the slots below, name: "Define and update the classification of typical customers"
// Ours, printed from the slots below, definition: "Define and update the classification of typical customers, so that two people put the same typical customers in the same group. The groups are stated by the customer experience strategy record. Which group is part of which is stated by nothing, because the typical customers stand side by side, and none is part of another. What puts a thing in a group is stated by the stakeholder profile record and the validation interview record. Who relies on it is stated by the customer experience strategy record. It is changed only by the role record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile and validation interview records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_1: Element = {
  id: "1.2.8.2.1", level: 5, parent: E1_2_8_2,
  pcf_id: 16612,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("define and update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: StakeholderProfile, words: "typical customers" }, {
    groups: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    order: proposed({ none: "the typical customers stand side by side, and none is part of another" }, TEMPLATE_DRAFT),
    test: proposed([{ record: StakeholderProfile }, { record: ValidationInterview }], TEMPLATE_DRAFT),
    used_by: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Role }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationInterview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to design your marketing strategies around personas", DEFINITION_CUE, 0.77, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
