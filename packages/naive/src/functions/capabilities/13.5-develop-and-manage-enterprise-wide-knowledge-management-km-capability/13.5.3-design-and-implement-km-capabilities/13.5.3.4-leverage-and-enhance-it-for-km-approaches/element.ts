import { E13_5_3, E13_5_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmApproachesDecision, KmItNeedsRequest } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";

// APQC PCF 8.0, element 20967, name: "Leverage and enhance IT for KM approaches"
// APQC PCF 8.0, element 20967, definition: "Using existing technologies to improve an organization’s knowledge management processes. Research available third-party offerings. Develop proprietary solutions. Employ knowledge engineers, data scientists and other relevant personnel."
// Ours, printed from the slots below, name: "Improve the system for keeping and finding knowledge"
// Ours, printed from the slots below, definition: "Improve the system for keeping and finding knowledge, so that those who rely on keeping and finding knowledge can count on it to work, and know what happens when it does not. What it does for its users is stated by a KM IT needs request that activity 13.5.3.4 raises. What it is made of is stated by the knowledge sources record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the knowledge article record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the knowledge sources record. It starts when the KM approaches decision is taken. It reads the KM approaches and connection records. It is held to the KM strategy record. The capabilities agent performs it. It raises a KM IT needs request."
export const e13_5_3_4: Element = {
  id: "13.5.3.4", level: 4, parent: E13_5_3,
  pcf_id: 20967,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("improve", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "keeping and finding knowledge" }, {
    does: proposed({ request: KmItNeedsRequest, raised_by: E13_5_3_4 }, TEMPLATE_DRAFT),
    parts: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KmItNeedsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KmApproachesDecision, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
