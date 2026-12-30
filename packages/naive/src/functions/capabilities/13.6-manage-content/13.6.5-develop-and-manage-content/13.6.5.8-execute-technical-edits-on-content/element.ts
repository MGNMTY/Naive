import { E13_6_4_5, E13_6_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentAuditComputation, NamingAndTaggingStandardDecision } from "../../../../shared/owed.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { WhereUsed } from "../../../../../records/types/where-used.record.ts";

// APQC PCF 8.0, element 21678, name: "Execute technical edits on content"
// APQC PCF 8.0, element 21678, definition: "Performing technical edits to ensure content meets formatting, accessibility, usability, and technical quality requirements. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Make each change to an article's layout, tags and links"
// Ours, printed from the slots below, definition: "Make each change to an article's layout, tags and links, so that an article's layout, tags and links is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge article record. Why it is made is stated by the naming and tagging standard decision. Whom and what it touches is stated by the where used record. What could go wrong is stated by nothing, because no risk is written down for a change of layout. How it is undone is stated by nothing, because the article has no field that says how an edit is undone. It is approved only by the decision rights record. That it took hold is shown by content audit, which activity 13.6.4.5 computes. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article record. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article and content review records."
export const e13_6_5_8: Element = {
  id: "13.6.5.8", level: 4, parent: E13_6_5,
  pcf_id: 21678,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeArticle, words: "an article's layout, tags and links" }, {
    from_to: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reason: proposed({ decision: NamingAndTaggingStandardDecision }, TEMPLATE_DRAFT),
    touches: proposed({ record: WhereUsed }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for a change of layout" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the article has no field that says how an edit is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }, { record: ContentReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: NamingAndTaggingStandardDecision, source: E13_6_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure content meets formatting", DEFINITION_CUE, 0.8, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
