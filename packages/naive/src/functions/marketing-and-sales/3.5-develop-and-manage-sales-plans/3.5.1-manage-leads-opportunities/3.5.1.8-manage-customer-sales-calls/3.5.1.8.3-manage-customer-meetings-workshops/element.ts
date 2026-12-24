import { E3_5_1_8 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { EventTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ContactingAPartyIsAPersonsActControl, Founder, NoContactDetailsInAnyRecordControl } from "../../../../../shared/owed.ts";
import { owed } from "../../../../../../records/record-type.ts";
import { Interaction } from "../../../../../../records/types/interaction.record.ts";
import { Meeting } from "../../../../../../records/types/meeting.record.ts";
import { Opportunity } from "../../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20012, name: "Manage customer meetings/workshops"
// APQC PCF 8.0, element 20012, definition: "Arranging and leading meetings, seminars, workshops and training events with customers to educate them about current offerings, best practices and technological advances to provide more value to customers and to increase their attrition and loyalty."
// Ours, printed from the slots below, name: "Hold each event for showing customers how to get more from the products"
// Ours, printed from the slots below, definition: "Hold each event for showing customers how to get more from the products, so that the people showing customers how to get more from the products needs settle in one sitting what they could not settle apart. What it is for is stated by the opportunity record and the product record. Who must be there is stated by the relationship record. When and where is stated by the meeting record and the interaction record. What is gone through is stated by the meeting record. What came out of it is stated by the interaction record. It starts when the relationship record is written. It reads the opportunity, relationship and product records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the interaction record."
export const e3_5_1_8_3: Element = {
  id: "3.5.1.8.3", level: 5, parent: E3_5_1_8,
  pcf_id: 20012,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Interaction, words: "showing customers how to get more from the products" }, {
    purpose: proposed([{ record: Opportunity }, { record: Product }], TEMPLATE_DRAFT),
    people: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    when: proposed([{ record: Meeting }, { record: Interaction }], TEMPLATE_DRAFT),
    agenda: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    outcome: proposed({ record: Interaction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Interaction, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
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
