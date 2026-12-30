import { E13, E13_5_3, E13_5_4, E13_6, E13_6_2, E13_6_6, E13_6_7 } from "../../handles.ts";
import { E7_8_3 } from "../../../human-capital/handles.ts";
import { E3_2_6, E3_3_4 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_1_3 } from "../../../products/handles.ts";
import { CapabilitiesAgent, NamingAndTaggingStandardDecision } from "../../../shared/owed.ts";
import { E4_3_1 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { ContentReview } from "../../../../records/types/content-review.record.ts";
import { Glossary } from "../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { RawSource } from "../../../../records/types/raw-source.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const ArticleRequested = owed("article-requested", "trigger", "a request with no module yet", "another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities");
const QuestionRepeated = owed("question-repeated", "trigger", "an event with no module yet", "a question repeats");

// APQC PCF 8.0, element 21670, name: "Develop and manage content"
// APQC PCF 8.0, element 21670, definition: "Creating, acquiring, refining, and maintaining content to ensure it is accurate, relevant, consistent, and aligned with organizational standards and intended use. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI). Apply metadata, tags, and semantic relationships to improve findability, compliance, and reuse."
// Ours, printed from the slots below, name: "Write the knowledge about what customers and staff keep asking"
// Ours, printed from the slots below, definition: "Write the knowledge about what customers and staff keep asking, so that what was learned about what customers and staff keep asking is used by those who were not there. What was learned is stated by the knowledge article record. That it is so is shown by the support case record, the project record, the postmortem record and the raw source record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article, glossary, support case, project, postmortem, product, marketing brand and raw source records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article and content review records."
export const e13_6_5: Element = {
  id: "13.6.5", level: 3, parent: E13_6,
  pcf_id: 21670,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: KnowledgeArticle, words: "what customers and staff keep asking" }, {
    learned: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }, { record: RawSource }], TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }, { record: ContentReview, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Glossary, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Project, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: RawSource, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: NamingAndTaggingStandardDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: ArticleRequested },
    { kind: "event", ref: QuestionRepeated },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_8_3,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_5_3,"kind":"input"},{"to":E3_3_4,"kind":"input"},{"to":E13_6_7,"kind":"input"},{"to":E4_3_1,"kind":"input"},{"to":E13_5_4,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E13_6_2,"kind":"input"},{"to":E2_1_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
