import { E3_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, NoContactDetailsInAnyRecordControl, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10188, name: "Identify potential customers"
// APQC PCF 8.0, element 10188, definition: "Identifying people who can be converted into customers. Leverage personal and professional networks, business research over databases and directories, and secondary research."
// Ours, printed from the slots below, name: "Propose the relationship with anyone who might buy"
// Ours, printed from the slots below, definition: "Propose the relationship with anyone who might buy, so that anyone who might buy and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the segment record. What the business owes them is stated by nothing, because the business owes nothing to someone it has not spoken to yet. Who speaks to them, and how often, is stated by nothing, because no one has spoken to them yet. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record. It starts when a lead arrives, inbound, from a campaign or by referral or the daily or weekly pipeline review falls due. It reads the stakeholder profile, segment and relationship records. It is held to the rule that no record holds contact details. The marketing and sales agent performs it. It writes the relationship record."
export const e3_5_1_1: Element = {
  id: "3.5.1.1", level: 4, parent: E3_5_1,
  pcf_id: 10188,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.51), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "anyone who might buy" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: Segment }, TEMPLATE_DRAFT),
    owed: proposed({ none: "the business owes nothing to someone it has not spoken to yet" }, TEMPLATE_DRAFT),
    contact: proposed({ none: "no one has spoken to them yet" }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NoContactDetailsInAnyRecordControl, source: E3_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
