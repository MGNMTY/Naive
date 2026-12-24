import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CustomerExperienceStrategy, StakeholderProfile, StrategyAgent } from "../../../../../shared/owed.ts";
import { E1_2_8_2 } from "../../../../handles.ts";
import { Customer } from "../../../../../../records/types/customer.record.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { Permission } from "../../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 19966, name: "Define single view of the customer for the organization"
// APQC PCF 8.0, element 19966, definition: "Defining parameters to show aggregated, consistent, and holistic representation of known data about customers. Define key parameters which enable the tracking of customers and communications across every channel."
// Ours, printed from the slots below, name: "Define the information about each customer across every channel"
// Ours, printed from the slots below, definition: "Define the information about each customer across every channel, so that anyone who may see it can rely on what is on record about each customer across every channel. What it says is stated by the customer experience strategy record. Where it comes from is stated by the stakeholder profile record, the customer record and the interaction record. What it is used for is stated by the customer experience strategy record. That it is right is shown by nothing, because no record says how the facts about one customer are checked against each other. Who may see and change it is stated by the permission record. How long it is kept is stated by the access and retention decision. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile record. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_2_3: Element = {
  id: "1.2.8.2.3", level: 5, parent: E1_2_8_2,
  pcf_id: 19966,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Customer, words: "each customer across every channel" }, {
    holds: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    source: proposed([{ record: StakeholderProfile }, { record: Customer }, { record: Interaction }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record says how the facts about one customer are checked against each other" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: StakeholderProfile, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
