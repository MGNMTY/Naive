// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_6, E13_6_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EstablishedTermFirstControl, TermEngineControl } from "../../metamodel/owed-controls.ts";
import { NamingAndTaggingStandardDecision } from "../../metamodel/owed-decisions.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { ContentStrategyChanged, ContentTermAppeared } from "../../metamodel/owed-triggers.ts";
import { Glossary } from "../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";

// APQC PCF 8.0, element 21656, name: "Develop and manage taxonomies"
// APQC PCF 8.0, element 21656, definition: "Developing and managing taxonomies, ontologies, and related semantic structures to classify, enrich, and relate enterprise content and knowledge assets, supporting consistent interpretation, discoverability, reuse, and advanced capabilities such as automated classification and semantic processing."
export const e13_6_2: Element = {
  id: "13.6.2", level: 3, parent: E13_6,
  pcf_id: 21656,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Glossary, type: "stored", place: "inside" },
    { record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Glossary, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: TermEngineControl, source: BUSINESS },
    { ref: EstablishedTermFirstControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ContentTermAppeared },
    { kind: "event", ref: ContentStrategyChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21657, name: "Determine content management requirements"
// APQC PCF 8.0, element 21657, definition: "Identifying functional, operational, governance, and compliance requirements that content management practices and solutions must satisfy across the organization."
export const e13_6_2_1: Element = {
  id: "13.6.2.1", level: 4, parent: E13_6_2,
  pcf_id: 21657,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.39), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21658, name: "Define content taxonomies"
// APQC PCF 8.0, element 21658, definition: "Establishing content metadata structures that function as a common classification language by defining hierarchical categories and attributes used to organize and relate content, ensuring consistency across formats, business areas, and locations and supporting discoverability and semantic enrichment."
export const e13_6_2_2: Element = {
  id: "13.6.2.2", level: 4, parent: E13_6_2,
  pcf_id: 21658,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Glossary, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Glossary, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: TermEngineControl, source: E13_6_2 },
    { ref: EstablishedTermFirstControl, source: E13_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to organize and relate content , ensuring consistency across formats , business areas , and locations and supporting discoverability and semantic enrichment", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21659, name: "Define file naming standards and tagging requirements"
// APQC PCF 8.0, element 21659, definition: "Defining standardized conventions for naming, versioning, and tagging digital files and content assets to support consistency, findability, and compliance across the organization. Establish required metadata elements and tagging structures aligned with enterprise taxonomies, information architecture, and regulatory or operational needs."
export const e13_6_2_3: Element = {
  id: "13.6.2.3", level: 4, parent: E13_6_2,
  pcf_id: 21659,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Glossary, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support consistency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
