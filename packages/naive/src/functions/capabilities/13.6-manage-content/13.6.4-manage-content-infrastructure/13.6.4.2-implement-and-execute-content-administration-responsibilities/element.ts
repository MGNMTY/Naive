import { E13_6_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent, ContentSystemsOfRecordDecision } from "../../../../shared/owed.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 21665, name: "Implement and execute content administration responsibilities"
// APQC PCF 8.0, element 21665, definition: "Executing administrative activities required to manage content systems, permissions, structures, and configurations in accordance with defined standards and governance."
// Ours, printed from the slots below, name: "Assign each role in looking after the places where content is kept"
// Ours, printed from the slots below, definition: "Assign each role in looking after the places where content is kept, so that every part of looking after the places where content is kept has one holder who knows it is theirs. What its holder answers for is stated by the knowledge sources record. What its holder may decide is stated by the access and retention decision. What its holder must be able to do is stated by nothing, because nothing written says what the person who looks after a place must be able to do. Who holds it is stated by the knowledge sources record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because the list of places names no stand-in. It starts when the content systems of record are decided or a content audit falls due. It reads the knowledge sources record. It is held to the content systems of record and access and retention records. The capabilities agent performs it. It writes the knowledge sources record."
export const e13_6_4_2: Element = {
  id: "13.6.4.2", level: 4, parent: E13_6_4,
  pcf_id: 21665,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("assign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: KnowledgeSources, words: "looking after the places where content is kept" }, {
    does: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    may: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    needs: proposed({ none: "nothing written says what the person who looks after a place must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "the list of places names no stand-in" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeSources, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeSources, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ContentSystemsOfRecordDecision, source: E13_6_4 },
    { ref: AccessAndRetentionDecision, source: E13_6_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
