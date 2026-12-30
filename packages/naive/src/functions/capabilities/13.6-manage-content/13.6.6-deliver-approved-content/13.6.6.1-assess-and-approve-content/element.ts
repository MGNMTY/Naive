import { E13_6_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { PublicationPolicy } from "../../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";

// APQC PCF 8.0, element 21680, name: "Assess and approve content"
// APQC PCF 8.0, element 21680, definition: "Reviewing content to confirm accuracy, quality, compliance, and readiness prior to approval for distribution or use."
// Ours, printed from the slots below, name: "Make the decision about whether an article may be used"
// Ours, printed from the slots below, definition: "Make the decision about whether an article may be used, so that the choice about whether an article may be used is made once, by the one who may make it, for reasons that can be read later. The question is stated by the knowledge article record. What could be chosen is stated by the knowledge article record. The options are judged by the publication policy record. What is known about each option is stated by the knowledge article record. Who may decide is stated by the decision rights record. What follows from it is stated by the publications record. It starts when an article is drafted. It reads the knowledge article record. It is held to the publication policy record. The founder performs it. It writes the knowledge article and content review records."
export const e13_6_6_1: Element = {
  id: "13.6.6.1", level: 4, parent: E13_6_6,
  pcf_id: 21680,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: KnowledgeArticle, words: "whether an article may be used" }, {
    question: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    options: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    criteria: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Publications }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }, { record: ContentReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_6_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
