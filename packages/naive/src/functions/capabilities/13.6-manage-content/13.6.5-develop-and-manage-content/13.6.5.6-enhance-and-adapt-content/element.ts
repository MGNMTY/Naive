import { E13_6_1_8, E13_6_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentIntelligenceComputation } from "../../../../shared/owed.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";

// APQC PCF 8.0, element 21676, name: "Enhance and adapt content"
// APQC PCF 8.0, element 21676, definition: "Enhancing and adapting content to support new or different audiences, formats, channels, or contexts while preserving core meaning and intent of the original content. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Make each change to an article for new readers or another channel"
// Ours, printed from the slots below, definition: "Make each change to an article for new readers or another channel, so that an article for new readers or another channel is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge article record. Why it is made is stated by content intelligence, which activity 13.6.1.8 computes. Whom and what it touches is stated by the knowledge article record. What could go wrong is stated by nothing, because no risk is written down for giving an article new readers. How it is undone is stated by nothing, because the article has no field that says how an edit is undone. It is approved only by the decision rights record. That it took hold is shown by the publications record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article record. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article and content review records."
export const e13_6_5_6: Element = {
  id: "13.6.5.6", level: 4, parent: E13_6_5,
  pcf_id: 21676,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeArticle, words: "an article for new readers or another channel" }, {
    from_to: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reason: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    touches: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for giving an article new readers" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the article has no field that says how an edit is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Publications }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }, { record: ContentReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support new", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
