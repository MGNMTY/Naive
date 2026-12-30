import { E13_6_1_8, E13_6_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ContentIntelligenceComputation } from "../../../../shared/owed.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Publications } from "../../../../../records/types/publications.record.ts";

// APQC PCF 8.0, element 21686, name: "Evaluate content"
// APQC PCF 8.0, element 21686, definition: "Evaluating content usage, effectiveness, and relevance to inform updates, improvements, or retirement decisions."
// Ours, printed from the slots below, name: "Evaluate the performance of each article in use"
// Ours, printed from the slots below, definition: "Evaluate the performance of each article in use, so that where each article in use falls short is seen while there is still time to act. What was expected is stated by nothing, because nobody has set how often an article should be used. What happened is stated by the knowledge article record and the publications record. How far apart the two are is content intelligence, which activity 13.6.1.8 computes. Why they differ is stated by nothing, because the article counts its use and not why it is used or passed over. What is done about it is stated by the knowledge article record. It starts when an article's review date falls due or an article's retention ends. It reads the knowledge article and publications records. It is held to the access and retention record. The capabilities agent performs it. It writes the knowledge article and content review records."
export const e13_6_7_1: Element = {
  id: "13.6.7.1", level: 4, parent: E13_6_7,
  pcf_id: 21686,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: KnowledgeArticle, words: "each article in use" }, {
    expected: proposed({ none: "nobody has set how often an article should be used" }, TEMPLATE_DRAFT),
    happened: proposed([{ record: KnowledgeArticle }, { record: Publications }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the article counts its use and not why it is used or passed over" }, TEMPLATE_DRAFT),
    answer: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }, { record: ContentReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform updates , improvements , or retirement decisions", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
