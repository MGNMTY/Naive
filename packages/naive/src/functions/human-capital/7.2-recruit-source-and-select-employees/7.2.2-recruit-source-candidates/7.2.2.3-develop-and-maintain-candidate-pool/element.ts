import { E7_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, NoContactDetailsInAnyRecordControl, StakeholderProfile } from "../../../../shared/owed.ts";
import { Consent } from "../../../../../records/types/consent.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Relationship } from "../../../../../records/types/relationship.record.ts";

// APQC PCF 8.0, element 21699, name: "Develop and maintain candidate pool"
// APQC PCF 8.0, element 21699, definition: "Cultivating relationships with potential job candidates even when there are no immediate openings. Building the talent pipeline for potential future hiring needs."
// Ours, printed from the slots below, name: "Build the relationship with people the business may want to hire later"
// Ours, printed from the slots below, definition: "Build the relationship with people the business may want to hire later, so that people the business may want to hire later and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by nothing, because no record says what the business owes a person it may hire later. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by the relationship record. How it stands now is seen from the relationship record. It starts when a job requisition is approved or the founder seeks a cofounder. It reads the relationship, party and stakeholder profile records. It is held to the rule that no record holds contact details. The human capital agent performs it. It writes the relationship and consent records."
export const e7_2_2_3: Element = {
  id: "7.2.2.3", level: 4, parent: E7_2_2,
  pcf_id: 21699,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "people the business may want to hire later" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed({ none: "no record says what the business owes a person it may hire later" }, TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Relationship, type: "stored", place: "inside" },
    { record: Consent, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Party, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E7_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
