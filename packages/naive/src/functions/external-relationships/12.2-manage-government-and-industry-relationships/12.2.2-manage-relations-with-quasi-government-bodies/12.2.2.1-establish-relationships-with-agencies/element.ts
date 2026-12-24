import { E12_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RelationshipTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12875, name: "Establish relationships with agencies"
// APQC PCF 8.0, element 12875, definition: "Engaging government, regulatory, or industry agencies to establish relationships. Analyze steps and requirements necessary for inclusion, if needed."
// Ours, printed from the slots below, name: "Start the relationship with an agency the business has not dealt with before"
// Ours, printed from the slots below, definition: "Start the relationship with an agency the business has not dealt with before, so that an agency the business has not dealt with before and the business both keep getting what they stay for. The other side is stated by the relationship record and the party record. What the business gets from it is stated by the stakeholder profile record. What the business owes them is stated by the relationship record and the obligation record. Who speaks to them, and how often, is stated by the relationship record. What has passed between them is stated by nothing, because the two have not dealt with each other yet. How it stands now is seen from the relationship record. It starts when an agency the business must deal with is named, an audit inquiry is routed to External relationships or a meeting with an agency falls due. It reads the stakeholder profile and obligation records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the relationship record."
export const e12_2_2_1: Element = {
  id: "12.2.2.1", level: 4, parent: E12_2_2,
  pcf_id: 12875,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("start", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "an agency the business has not dealt with before" }, {
    party: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    gives: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    owed: proposed([{ record: Relationship }, { record: Obligation }], TEMPLATE_DRAFT),
    contact: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    history: proposed({ none: "the two have not dealt with each other yet" }, TEMPLATE_DRAFT),
    health: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
