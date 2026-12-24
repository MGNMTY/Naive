import { E13_6_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { KnowledgeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, NamingAndTaggingStandardDecision } from "../../../../shared/owed.ts";
import { Glossary } from "../../../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21673, name: "Prepare created content"
// APQC PCF 8.0, element 21673, definition: "Preparing newly created content for use by applying required standards, structure, and controls prior to review and approval."
// Ours, printed from the slots below, name: "Write up the knowledge about the business's own cases, projects and mistakes"
// Ours, printed from the slots below, definition: "Write up the knowledge about the business's own cases, projects and mistakes, so that what was learned about the business's own cases, projects and mistakes is used by those who were not there. What was learned is stated by the knowledge article record. That it is so is shown by the support case record, the project record and the postmortem record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record and the glossary record. When it stops being true is stated by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the support case, project, postmortem, product and glossary records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
export const e13_6_5_3: Element = {
  id: "13.6.5.3", level: 4, parent: E13_6_5,
  pcf_id: 21673,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("write up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: KnowledgeArticle, words: "the business's own cases, projects and mistakes" }, {
    learned: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    shown_by: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }], TEMPLATE_DRAFT),
    applies: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    holder: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reached: proposed([{ record: KnowledgeArticle }, { record: Glossary }], TEMPLATE_DRAFT),
    stale_when: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Project, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: Product, place: "inside" },
    { record: Glossary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NamingAndTaggingStandardDecision, source: E13_6_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
