import { E12_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExternalRelationshipsAgent } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { EngagementProgram } from "../../../../../records/types/engagement-program.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 12877, name: "Maintain documentation of contacts"
// APQC PCF 8.0, element 12877, definition: "Keeping a repository of documents that contain information about the network of partners, prospects and customers. Keep records up-to-date with routine reviews and modify as needed."
// Ours, printed from the slots below, name: "Keep the information about the people the business deals with at each agency"
// Ours, printed from the slots below, definition: "Keep the information about the people the business deals with at each agency, so that anyone who may see it can rely on what is on record about the people the business deals with at each agency. What it says is stated by the relationship record and the party record. Where it comes from is stated by the meeting record. What it is used for is stated by the meeting record and the engagement program record. That it is right is shown by nothing, because no record shows when a contact was last checked. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long a contact is kept. It starts when an agency the business must deal with is named, an audit inquiry is routed to External relationships or a meeting with an agency falls due. It reads the relationship and meeting records. It is held to the publication policy and decision rights records. The external relationships agent performs it. It writes the relationship record."
export const e12_2_2_3: Element = {
  id: "12.2.2.3", level: 4, parent: E12_2_2,
  pcf_id: 12877,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "the people the business deals with at each agency" }, {
    holds: proposed([{ record: Relationship }, { record: Party }], TEMPLATE_DRAFT),
    source: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    used_for: proposed([{ record: Meeting }, { record: EngagementProgram }], TEMPLATE_DRAFT),
    correct: proposed({ none: "no record shows when a contact was last checked" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long a contact is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Meeting, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ExternalRelationshipsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
