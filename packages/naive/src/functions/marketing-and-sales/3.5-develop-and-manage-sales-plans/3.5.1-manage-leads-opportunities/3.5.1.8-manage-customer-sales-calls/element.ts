import { E3_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContactingAPartyIsAPersonsActControl, Founder, NoContactDetailsInAnyRecordControl, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10184, name: "Manage customer sales calls"
// APQC PCF 8.0, element 10184, definition: "Managing the entire sales process, from using leads to open sales to closing sales and creating records. Govern all sales activities. Make sales calls based on leads and preparatory work (drafting terms of the sale, creating proposals, suggesting prices, etc.). Close the sale, along with any administrative activities related to data entry and the processing of the sale."
// Ours, printed from the slots below, name: "Manage the process for taking each sale from first call to signed deal"
// Ours, printed from the slots below, definition: "Manage the process for taking each sale from first call to signed deal, so that taking each sale from first call to signed deal comes out the same way each time, whoever does the work. What starts it is stated by the opportunity record. What it takes in is stated by the stakeholder profile record, the product record and the relationship record. The steps are stated by nothing, because no record sets out the steps of a sales conversation. The rules it is held to are stated by the publication policy record. What comes out is stated by the interaction record and the opportunity record. Whether it goes right is seen from the opportunity record. Who answers for it is stated by the opportunity record. It starts when the relationship record is written. It reads the opportunity, relationship, stakeholder profile, product and interaction records. It is held to the publication policy record, the rule that contacting a party is a person's act and the rule that no record holds contact details. The founder performs it. It writes the interaction and opportunity records."
export const e3_5_1_8: Element = {
  id: "3.5.1.8", level: 4, parent: E3_5_1,
  pcf_id: 10184,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Opportunity, words: "taking each sale from first call to signed deal" }, {
    start: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    uses: proposed([{ record: StakeholderProfile }, { record: Product }, { record: Relationship }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record sets out the steps of a sales conversation" }, TEMPLATE_DRAFT),
    rules: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    watched: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    owner: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Interaction, type: "stored", place: "inside" },
    { record: Opportunity, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Interaction, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_5_1 },
    { ref: ContactingAPartyIsAPersonsActControl, source: E3_5_1 },
    { ref: NoContactDetailsInAnyRecordControl, source: E3_5_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
