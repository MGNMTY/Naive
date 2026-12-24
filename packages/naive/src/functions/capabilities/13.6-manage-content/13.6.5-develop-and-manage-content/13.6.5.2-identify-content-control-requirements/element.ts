import { E13_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessAndRetentionDecision, CapabilitiesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 21672, name: "Identify content control requirements"
// APQC PCF 8.0, element 21672, definition: "Identifying control requirements for content, including review, approval, access, and compliance needs across the content lifecycle."
// Ours, printed from the slots below, name: "Set each requirement of an article that is ready for use"
// Ours, printed from the slots below, definition: "Set each requirement of an article that is ready for use, so that whoever makes an article that is ready for use, and whoever checks it, mean the same thing by done. What must hold is stated by the knowledge article record. Where it comes from is stated by the publication policy record and the access and retention decision. What must meet it is stated by the knowledge article record. By when it must hold is stated by nothing, because an article has no date by which it must be ready. That it holds is shown by the knowledge article record. It is changed or dropped only by the decision rights record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article record. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
export const e13_6_5_2: Element = {
  id: "13.6.5.2", level: 4, parent: E13_6_5,
  pcf_id: 21672,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: KnowledgeArticle, words: "an article that is ready for use" }, {
    must_hold: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: PublicationPolicy }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    met_by: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    due: proposed({ none: "an article has no date by which it must be ready" }, TEMPLATE_DRAFT),
    check: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
