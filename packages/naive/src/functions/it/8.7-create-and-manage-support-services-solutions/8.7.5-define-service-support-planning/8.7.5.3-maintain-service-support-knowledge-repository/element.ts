import { E8_7_5, E8_7_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, KnowledgeArticleRequest } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20898, name: "Maintain service support knowledge repository"
// APQC PCF 8.0, element 20898, definition: "Create and maintain service support knowledge repository. Store, maintain, access, revise, and use knowledge for IT services. Review knowledge trends and implement knowledge transfer methodologies for competitive advantage."
// Ours, printed from the slots below, name: "Keep up the knowledge about solving the IT problems people have had before"
// Ours, printed from the slots below, definition: "Keep up the knowledge about solving the IT problems people have had before, so that what was learned about solving the IT problems people have had before is used by those who were not there. What was learned is stated by a knowledge article request that activity 8.7.5.3 raises and the postmortem record. That it is so is shown by the support case record and the service request record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when a period ends or a support case could have run long since the last run. It reads the support case, service request, postmortem and incident records. The IT agent performs it. It writes the knowledge article and request records. It raises a knowledge article request."
export const e8_7_5_3: Element = {
  id: "8.7.5.3", level: 4, parent: E8_7_5,
  pcf_id: 20898,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: KnowledgeArticle, words: "solving the IT problems people have had before" }, {
    learned: proposed([{ request: KnowledgeArticleRequest, raised_by: E8_7_5_3 }, { record: Postmortem }], TEMPLATE_DRAFT),
    shown_by: proposed([{ record: SupportCase }, { record: ServiceRequest }], TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KnowledgeArticleRequest, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
