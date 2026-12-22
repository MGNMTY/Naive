// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_6, E13_6_2, E13_6_4_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ClassificationTemplate, PolicyTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Glossary } from "../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContentAuditComputation = owed("content-audit", "computation", "a computation with no module yet");
const EstablishedTermFirstControl = owed("established-term-first", "control", "a rule the function views name, with no module yet", "rule that an established term comes before a coined one");
const TermEngineControl = owed("term-engine", "control", "a rule the function views name, with no module yet", "term engine (EE-095) for classification terms");
const NamingAndTaggingStandardDecision = owed("naming-and-tagging-standard", "decision", "a decision kind with no module yet", "naming and tagging standard");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ContentStrategyChanged = owed("content-strategy-changed", "trigger", "an event with no module yet", "the content strategy changes");
const ContentTermAppeared = owed("content-term-appeared", "trigger", "an event with no module yet", "a new term appears in content");

// APQC PCF 8.0, element 21656, name: "Develop and manage taxonomies"
// APQC PCF 8.0, element 21656, definition: "Developing and managing taxonomies, ontologies, and related semantic structures to classify, enrich, and relate enterprise content and knowledge assets, supporting consistent interpretation, discoverability, reuse, and advanced capabilities such as automated classification and semantic processing."
// Ours, printed from the slots below, name: "Keep the classification of content and the files that hold it"
// Ours, printed from the slots below, definition: "Keep the classification of content and the files that hold it, so that two people put the same content and the files that hold it in the same group. The groups are stated by the glossary record. Which group is part of which is stated by nothing, because the glossary lists terms and not which one sits under which. What puts a thing in a group is stated by the glossary record and the naming and tagging standard decision. Who relies on it is stated by the knowledge article record. It is changed only by the decision rights record. It starts when a new term appears in content or the content strategy changes. It reads the glossary, knowledge article and marketing brand records. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The capabilities agent performs it. It writes the glossary record. It records the naming and tagging standard decision."
export const e13_6_2: Element = {
  id: "13.6.2", level: 3, parent: E13_6,
  pcf_id: 21656,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Glossary, words: "content and the files that hold it" }, {
    groups: proposed({ record: Glossary }, TEMPLATE_DRAFT),
    order: proposed({ none: "the glossary lists terms and not which one sits under which" }, TEMPLATE_DRAFT),
    test: proposed([{ record: Glossary }, { decision: NamingAndTaggingStandardDecision }], TEMPLATE_DRAFT),
    used_by: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21657, name: "Determine content management requirements"
// APQC PCF 8.0, element 21657, definition: "Identifying functional, operational, governance, and compliance requirements that content management practices and solutions must satisfy across the organization."
// Ours, printed from the slots below, name: "Work out each requirement of content made for use across the business"
// Ours, printed from the slots below, definition: "Work out each requirement of content made for use across the business, so that whoever makes content made for use across the business, and whoever checks it, mean the same thing by done. What must hold is stated by the naming and tagging standard decision. Where it comes from is stated by the publication policy record. What must meet it is stated by the knowledge article record. By when it must hold is stated by nothing, because the decision gives no date by which content must meet it. That it holds is shown by content audit, which activity 13.6.4.5 computes. It is changed or dropped only by the decision rights record. It starts when a new term appears in content or the content strategy changes. It reads the knowledge article record. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The capabilities agent performs it. It records the naming and tagging standard decision."
export const e13_6_2_1: Element = {
  id: "13.6.2.1", level: 4, parent: E13_6_2,
  pcf_id: 21657,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.39), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: KnowledgeArticle, words: "content made for use across the business" }, {
    must_hold: proposed({ decision: NamingAndTaggingStandardDecision }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    met_by: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    due: proposed({ none: "the decision gives no date by which content must meet it" }, TEMPLATE_DRAFT),
    check: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21658, name: "Define content taxonomies"
// APQC PCF 8.0, element 21658, definition: "Establishing content metadata structures that function as a common classification language by defining hierarchical categories and attributes used to organize and relate content, ensuring consistency across formats, business areas, and locations and supporting discoverability and semantic enrichment."
// Ours, printed from the slots below, name: "Define the classification of content topics"
// Ours, printed from the slots below, definition: "Define the classification of content topics, so that two people put the same content topics in the same group. The groups are stated by the glossary record. Which group is part of which is stated by nothing, because the glossary lists terms and not which one sits under which. What puts a thing in a group is stated by the glossary record. Who relies on it is stated by the knowledge article record. It is changed only by the decision rights record. It starts when a new term appears in content or the content strategy changes. It reads the glossary and knowledge article records. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The capabilities agent performs it. It writes the glossary record."
export const e13_6_2_2: Element = {
  id: "13.6.2.2", level: 4, parent: E13_6_2,
  pcf_id: 21658,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: Glossary, words: "content topics" }, {
    groups: proposed({ record: Glossary }, TEMPLATE_DRAFT),
    order: proposed({ none: "the glossary lists terms and not which one sits under which" }, TEMPLATE_DRAFT),
    test: proposed({ record: Glossary }, TEMPLATE_DRAFT),
    used_by: proposed({ record: KnowledgeArticle }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to organize and relate content , ensuring consistency across formats , business areas , and locations and supporting discoverability and semantic enrichment", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21659, name: "Define file naming standards and tagging requirements"
// APQC PCF 8.0, element 21659, definition: "Defining standardized conventions for naming, versioning, and tagging digital files and content assets to support consistency, findability, and compliance across the organization. Establish required metadata elements and tagging structures aligned with enterprise taxonomies, information architecture, and regulatory or operational needs."
// Ours, printed from the slots below, name: "Write the policy on naming and tagging files"
// Ours, printed from the slots below, definition: "Write the policy on naming and tagging files, so that every case of naming and tagging files is decided the same way, without asking each time. The rules are stated by the naming and tagging standard decision. Whom and what they bind is stated by the knowledge article record and the marketing brand record. The figures it fixes are stated by nothing, because a rule about names and tags fixes no figures. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from content audit, which activity 13.6.4.5 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision gives no date for reading it again. It starts when the glossary record is written. It reads the glossary, knowledge article and marketing brand records. It is held to the term engine (EE-095) for classification terms record and the rule that an established term comes before a coined one. The founder performs it. It records the naming and tagging standard decision."
export const e13_6_2_3: Element = {
  id: "13.6.2.3", level: 4, parent: E13_6_2,
  pcf_id: 21659,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: KnowledgeArticle, words: "naming and tagging files" }, {
    rules: proposed({ decision: NamingAndTaggingStandardDecision }, TEMPLATE_DRAFT),
    binds: proposed([{ record: KnowledgeArticle }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    limits: proposed({ none: "a rule about names and tags fixes no figures" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ContentAuditComputation, from: E13_6_4_5 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision gives no date for reading it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: NamingAndTaggingStandardDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Glossary, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support consistency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
