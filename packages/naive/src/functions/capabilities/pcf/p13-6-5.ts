// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_5_3, E13_5_4, E13_6, E13_6_1_8, E13_6_2, E13_6_4_5, E13_6_5, E13_6_6, E13_6_7 } from "./handles.ts";
import { E7_8_3 } from "../../human-capital/pcf/handles.ts";
import { E3_2_6, E3_3_4 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_3 } from "../../products/pcf/handles.ts";
import { E4_3_1 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, IdeaTemplate, KnowledgeTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Glossary } from "../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";
import { RawSource } from "../../../records/types/raw-source.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { WhereUsed } from "../../../records/types/where-used.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContentAuditComputation = owed("content-audit", "computation", "a computation with no module yet");
const ContentIntelligenceComputation = owed("content-intelligence", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const NamingAndTaggingStandardDecision = owed("naming-and-tagging-standard", "decision", "a decision kind with no module yet", "naming and tagging standard");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ArticleRequested = owed("article-requested", "trigger", "a request with no module yet", "another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities");
const QuestionRepeated = owed("question-repeated", "trigger", "an event with no module yet", "a question repeats");

// APQC PCF 8.0, element 21670, name: "Develop and manage content"
// APQC PCF 8.0, element 21670, definition: "Creating, acquiring, refining, and maintaining content to ensure it is accurate, relevant, consistent, and aligned with organizational standards and intended use. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI). Apply metadata, tags, and semantic relationships to improve findability, compliance, and reuse."
// Ours, printed from the slots below, name: "Write the knowledge about what customers and staff keep asking"
// Ours, printed from the slots below, definition: "Write the knowledge about what customers and staff keep asking, so that what was learned about what customers and staff keep asking is used by those who were not there. What was learned is stated by the knowledge article record. That it is so is shown by the support case record, the project record, the postmortem record and the raw source record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record. When it stops being true is stated by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article, glossary, support case, project, postmortem, product, marketing brand and raw source records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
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
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], VIEW_DRAFT),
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

// APQC PCF 8.0, element 21671, name: "Identify new and existing content"
// APQC PCF 8.0, element 21671, definition: "Identifying content needs and existing content assets to support reuse, updates, and alignment with organizational requirements."
// Ours, printed from the slots below, name: "Collect each idea for an article to write or bring up to date"
// Ours, printed from the slots below, definition: "Collect each idea for an article to write or bring up to date, so that a good idea for an article to write or bring up to date is not lost, and a weak one is dropped early. The thing itself is stated by the support case record, the project record and the postmortem record. Who had it is stated by the support case record. The need it would meet is stated by the support case record. What it could be worth is stated by the knowledge article record. The cheapest way to find out is stated by nothing, because an article is short enough to write without a test first. Whether it is taken up, kept or dropped is stated by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article, support case, project and postmortem records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
export const e13_6_5_1: Element = {
  id: "13.6.5.1", level: 4, parent: E13_6_5,
  pcf_id: 21671,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("collect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: KnowledgeArticle, words: "an article to write or bring up to date" }, {
    what: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }], TEMPLATE_DRAFT),
    from: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    need: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    worth: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    test: proposed({ none: "an article is short enough to write without a test first" }, TEMPLATE_DRAFT),
    fate: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Project, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support reuse", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 21674, name: "Prepare acquired content"
// APQC PCF 8.0, element 21674, definition: "Preparing externally sourced or acquired content for organizational use by validating quality, applying standards, and aligning it with governance requirements."
// Ours, printed from the slots below, name: "Adapt the knowledge about subjects that outside sources cover"
// Ours, printed from the slots below, definition: "Adapt the knowledge about subjects that outside sources cover, so that what was learned about subjects that outside sources cover is used by those who were not there. What was learned is stated by the knowledge article record. That it is so is shown by the raw source record. When it applies is stated by the knowledge article record. Who knows it is stated by the knowledge article record. Others find it through the knowledge article record and the glossary record. When it stops being true is stated by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the raw source and glossary records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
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
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 21675, name: "Refine content"
// APQC PCF 8.0, element 21675, definition: "Refining content to improve clarity, accuracy, consistency, and quality for its existing intended purpose and audience. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Make each change to an article's wording"
// Ours, printed from the slots below, definition: "Make each change to an article's wording, so that an article's wording is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge article record. Why it is made is stated by the knowledge article record and content intelligence, which activity 13.6.1.8 computes. Whom and what it touches is stated by the where used record. What could go wrong is stated by nothing, because no risk is written down for a change of wording. How it is undone is stated by nothing, because the article has no field that says how an edit is undone. It is approved only by the decision rights record. That it took hold is shown by the knowledge article record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article and glossary records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
export const e13_6_5_5: Element = {
  id: "13.6.5.5", level: 4, parent: E13_6_5,
  pcf_id: 21675,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeArticle, words: "an article's wording" }, {
    from_to: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reason: proposed([{ record: KnowledgeArticle }, { computed: ContentIntelligenceComputation, from: E13_6_1_8 }], TEMPLATE_DRAFT),
    touches: proposed({ record: WhereUsed }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for a change of wording" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the article has no field that says how an edit is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Glossary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21676, name: "Enhance and adapt content"
// APQC PCF 8.0, element 21676, definition: "Enhancing and adapting content to support new or different audiences, formats, channels, or contexts while preserving core meaning and intent of the original content. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Make each change to an article for new readers or another channel"
// Ours, printed from the slots below, definition: "Make each change to an article for new readers or another channel, so that an article for new readers or another channel is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge article record. Why it is made is stated by content intelligence, which activity 13.6.1.8 computes. Whom and what it touches is stated by the knowledge article record. What could go wrong is stated by nothing, because no risk is written down for giving an article new readers. How it is undone is stated by nothing, because the article has no field that says how an edit is undone. It is approved only by the decision rights record. That it took hold is shown by the publications record. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article record. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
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
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support new", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21677, name: "Perform content branding"
// APQC PCF 8.0, element 21677, definition: "Applying branding elements and standards to content to ensure consistent identity, presentation, and alignment with organizational guidelines."
// Ours, printed from the slots below, name: "Make each change to an article's look and voice"
// Ours, printed from the slots below, definition: "Make each change to an article's look and voice, so that an article's look and voice is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge article record. Why it is made is stated by the marketing brand record. Whom and what it touches is stated by the knowledge article record. What could go wrong is stated by nothing, because no risk is written down for a change of look or voice. How it is undone is stated by nothing, because the article has no field that says how an edit is undone. It is approved only by the decision rights record. That it took hold is shown by nothing, because the article has no field that says it was checked against the brand. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article and marketing brand records. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
export const e13_6_5_7: Element = {
  id: "13.6.5.7", level: 4, parent: E13_6_5,
  pcf_id: 21677,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: KnowledgeArticle, words: "an article's look and voice" }, {
    from_to: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    reason: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
    touches: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for a change of look or voice" }, TEMPLATE_DRAFT),
    back: proposed({ none: "the article has no field that says how an edit is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ none: "the article has no field that says it was checked against the brand" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure consistent identity", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21678, name: "Execute technical edits on content"
// APQC PCF 8.0, element 21678, definition: "Performing technical edits to ensure content meets formatting, accessibility, usability, and technical quality requirements. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Make each change to an article's layout, tags and links"
// Ours, printed from the slots below, definition: "Make each change to an article's layout, tags and links, so that an article's layout, tags and links is altered on purpose, and what depended on the old way still works. What is altered is stated by the knowledge article record. Why it is made is stated by the naming and tagging standard decision. Whom and what it touches is stated by the where used record. What could go wrong is stated by nothing, because no risk is written down for a change of layout. How it is undone is stated by nothing, because the article has no field that says how an edit is undone. It is approved only by the decision rights record. That it took hold is shown by content audit, which activity 13.6.4.5 computes. It starts when another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities or a question repeats. It reads the knowledge article record. It is held to the naming and tagging standard record. The capabilities agent performs it. It writes the knowledge article record."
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
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: NamingAndTaggingStandardDecision, source: E13_6_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure content meets formatting", DEFINITION_CUE, 0.8, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
