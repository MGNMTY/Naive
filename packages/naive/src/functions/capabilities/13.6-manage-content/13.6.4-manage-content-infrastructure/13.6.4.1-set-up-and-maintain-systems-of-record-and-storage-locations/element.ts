import { E13_6_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ContentSystemsOfRecordDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 21664, name: "Set up and maintain systems of record and storage locations"
// APQC PCF 8.0, element 21664, definition: "Establishing and maintaining content repositories and systems of record to support secure storage, organization, access, and lifecycle management."
// Ours, printed from the slots below, name: "Set up the system for keeping each kind of content in its one official place"
// Ours, printed from the slots below, definition: "Set up the system for keeping each kind of content in its one official place, so that those who rely on keeping each kind of content in its one official place can count on it to work, and know what happens when it does not. What it does for its users is stated by the content systems of record decision. What it is made of is stated by the knowledge sources record. What it is connected to is stated by the connection record. Who uses it is stated by the access and retention decision. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the content systems of record are decided or a content audit falls due. It reads the knowledge sources and connection records. It is held to the content systems of record record. The capabilities agent performs it. It writes the knowledge sources record."
export const e13_6_4_1: Element = {
  id: "13.6.4.1", level: 4, parent: E13_6_4,
  pcf_id: 21664,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.58), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: KnowledgeSources, words: "keeping each kind of content in its one official place" }, {
    does: proposed({ decision: ContentSystemsOfRecordDecision }, TEMPLATE_DRAFT),
    parts: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeSources, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ContentSystemsOfRecordDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support secure storage", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
