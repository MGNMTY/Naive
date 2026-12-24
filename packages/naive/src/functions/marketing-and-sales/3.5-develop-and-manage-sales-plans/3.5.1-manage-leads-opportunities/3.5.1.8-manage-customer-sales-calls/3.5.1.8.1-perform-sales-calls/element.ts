import { E3_5_1_8 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ContactingAPartyIsAPersonsActControl, Founder, NoContactDetailsInAnyRecordControl, StakeholderProfile } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10190, name: "Perform sales calls"
// APQC PCF 8.0, element 10190, definition: "Communicating with customers and prospects with the intent of creating sales opportunities. Reach out to existing and prospective customers through alternate media and networking channels, apart from cold calling/emailing."
// Ours, printed from the slots below, name: "Open the communication about what the business could do for a possible buyer"
// Ours, printed from the slots below, definition: "Open the communication about what the business could do for a possible buyer, so that the people what the business could do for a possible buyer matters to know what they need to know, in time to use it. Whom it is for is stated by the relationship record and the stakeholder profile record. What it says is stated by the opportunity record and the product record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the interaction record. What it changed is seen from the interaction record. It goes out only once approved by the publication policy record. It starts when the relationship record is written. It reads the opportunity, relationship and stakeholder profile records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the interaction record."
export const e3_5_1_8_1: Element = {
  id: "3.5.1.8.1", level: 5, parent: E3_5_1_8,
  pcf_id: 10190,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("open", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Interaction, words: "what the business could do for a possible buyer" }, {
    audience: proposed([{ record: Relationship }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    message: proposed([{ record: Opportunity }, { record: Product }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    effect: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_5_1_8 },
    { ref: ContactingAPartyIsAPersonsActControl, source: E3_5_1_8 },
    { ref: NoContactDetailsInAnyRecordControl, source: E3_5_1_8 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
