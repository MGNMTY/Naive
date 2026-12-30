import { E13_6_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, NamingAndTaggingStandardDecision } from "../../../../shared/owed.ts";
import { ContentReview } from "../../../../../records/types/content-review.record.ts";
import { Glossary } from "../../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { RawSource } from "../../../../../records/types/raw-source.record.ts";

// APQC PCF 8.0, element 21674, name: "Prepare acquired content"
// APQC PCF 8.0, element 21674, definition: "Preparing externally sourced or acquired content for organizational use by validating quality, applying standards, and aligning it with governance requirements."
// Ours, printed from the slots below, name: "Adapt the knowledge about subjects that outside sources cover"
// Ours, printed from the slots below, definition: "Adapt the knowledge about subjects that outside sources cover, so that what was learned about subjects that outside sources cover is used by those who were not there. What was learned is stated by the knowledge article record. That it is so is shown by the raw source record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record and the glossary record. When it stops being true is stated by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the raw source and glossary records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article and content review records."
export const e13_6_5_4: Element = {
  id: "13.6.5.4", level: 4, parent: E13_6_5,
  pcf_id: 21674,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("adapt", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: RawSource, words: "subjects that outside sources cover" }, {
    learned: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: RawSource }, TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ record: KnowledgeArticle }, { record: Glossary }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }, { record: ContentReview, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: RawSource, place: "inside" },
    { record: Glossary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NamingAndTaggingStandardDecision, source: E13_6_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
