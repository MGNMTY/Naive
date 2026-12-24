import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_3, E5_4_3_6 } from "../../../handles.ts";
import { HarvestKnowledgeRequest, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20083, name: "Harvest knowledge"
// APQC PCF 8.0, element 20083, definition: "Garnering feedback from all avenues to collect a knowledge base concerning services rendered."
// Ours, printed from the slots below, name: "Gather the knowledge about how a finished service went"
// Ours, printed from the slots below, definition: "Gather the knowledge about how a finished service went, so that what was learned about how a finished service went is used by those who were not there. What was learned is stated by the service engagement record. That it is so is shown by the service engagement record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through a request to harvest knowledge that activity 5.4.3.6 raises and the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the service engagement record. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It raises a request to harvest knowledge."
export const e5_4_3_6: Element = {
  id: "5.4.3.6", level: 4, parent: E5_4_3,
  pcf_id: 20083,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.61), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: ServiceEngagement, words: "how a finished service went" }, {
    learned: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ request: HarvestKnowledgeRequest, raised_by: E5_4_3_6 }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceEngagement, type: "stored", place: "inside" },
    { record: HarvestKnowledgeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ServiceEngagement, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
