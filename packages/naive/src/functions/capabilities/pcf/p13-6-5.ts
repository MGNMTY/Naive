// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_5_3, E13_5_4, E13_6, E13_6_2, E13_6_5, E13_6_6, E13_6_7 } from "./handles.ts";
import { E7_8_3 } from "../../human-capital/pcf/handles.ts";
import { E3_2_6, E3_3_4 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_3 } from "../../products/pcf/handles.ts";
import { E4_3_1 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { NamingAndTaggingStandardDecision } from "../../metamodel/owed-decisions.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { ArticleRequested, QuestionRepeated } from "../../metamodel/owed-triggers.ts";
import { Glossary } from "../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { RawSource } from "../../../records/types/raw-source.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21670, name: "Develop and manage content"
// APQC PCF 8.0, element 21670, definition: "Creating, acquiring, refining, and maintaining content to ensure it is accurate, relevant, consistent, and aligned with organizational standards and intended use. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI). Apply metadata, tags, and semantic relationships to improve findability, compliance, and reuse."
export const e13_6_5: Element = {
  id: "13.6.5", level: 3, parent: E13_6,
  pcf_id: 21670,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_8_3,"kind":"input"},{"to":E13_6_6,"kind":"input"},{"to":E13_5_3,"kind":"input"},{"to":E3_3_4,"kind":"input"},{"to":E13_6_7,"kind":"input"},{"to":E4_3_1,"kind":"input"},{"to":E13_5_4,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E13_6_2,"kind":"input"},{"to":E2_1_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21671, name: "Identify new and existing content"
// APQC PCF 8.0, element 21671, definition: "Identifying content needs and existing content assets to support reuse, updates, and alignment with organizational requirements."
export const e13_6_5_1: Element = {
  id: "13.6.5.1", level: 4, parent: E13_6_5,
  pcf_id: 21671,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Project, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support reuse", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21672, name: "Identify content control requirements"
// APQC PCF 8.0, element 21672, definition: "Identifying control requirements for content, including review, approval, access, and compliance needs across the content lifecycle."
export const e13_6_5_2: Element = {
  id: "13.6.5.2", level: 4, parent: E13_6_5,
  pcf_id: 21672,
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21673, name: "Prepare created content"
// APQC PCF 8.0, element 21673, definition: "Preparing newly created content for use by applying required standards, structure, and controls prior to review and approval."
export const e13_6_5_3: Element = {
  id: "13.6.5.3", level: 4, parent: E13_6_5,
  pcf_id: 21673,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21674, name: "Prepare acquired content"
// APQC PCF 8.0, element 21674, definition: "Preparing externally sourced or acquired content for organizational use by validating quality, applying standards, and aligning it with governance requirements."
export const e13_6_5_4: Element = {
  id: "13.6.5.4", level: 4, parent: E13_6_5,
  pcf_id: 21674,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: RawSource, place: "inside" },
    { record: Glossary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: NamingAndTaggingStandardDecision, source: E13_6_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21675, name: "Refine content"
// APQC PCF 8.0, element 21675, definition: "Refining content to improve clarity, accuracy, consistency, and quality for its existing intended purpose and audience. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
export const e13_6_5_5: Element = {
  id: "13.6.5.5", level: 4, parent: E13_6_5,
  pcf_id: 21675,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Glossary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21676, name: "Enhance and adapt content"
// APQC PCF 8.0, element 21676, definition: "Enhancing and adapting content to support new or different audiences, formats, channels, or contexts while preserving core meaning and intent of the original content. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
export const e13_6_5_6: Element = {
  id: "13.6.5.6", level: 4, parent: E13_6_5,
  pcf_id: 21676,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("enhance", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support new", DEFINITION_CUE, 0.83, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21677, name: "Perform content branding"
// APQC PCF 8.0, element 21677, definition: "Applying branding elements and standards to content to ensure consistent identity, presentation, and alignment with organizational guidelines."
export const e13_6_5_7: Element = {
  id: "13.6.5.7", level: 4, parent: E13_6_5,
  pcf_id: 21677,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure consistent identity", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21678, name: "Execute technical edits on content"
// APQC PCF 8.0, element 21678, definition: "Performing technical edits to ensure content meets formatting, accessibility, usability, and technical quality requirements. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
export const e13_6_5_8: Element = {
  id: "13.6.5.8", level: 4, parent: E13_6_5,
  pcf_id: 21678,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: NamingAndTaggingStandardDecision, source: E13_6_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure content meets formatting", DEFINITION_CUE, 0.8, ["grounded"]),
  arrows: hole("not derived yet"),
};
