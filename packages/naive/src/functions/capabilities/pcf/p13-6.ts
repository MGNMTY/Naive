// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_6_1_8 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";
import { RawSource } from "../../../records/types/raw-source.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContentIntelligenceComputation = owed("content-intelligence", "computation", "a computation with no module yet");
const AccessAndRetentionDecision = owed("access-and-retention", "decision", "a decision kind with no module yet", "access and retention");
const ContentStrategyDecision = owed("content-strategy", "decision", "a decision kind with no module yet", "content strategy");

// APQC PCF 8.0, element 21646, name: "Manage Content"
// APQC PCF 8.0, element 21646, definition: "Storing, managing, curating and delivering enterprise content and knowledge assets to enable consistent reuse and informed decision making. Establish structures and governance that support classification, semantic enrichment, and lifecycle management of content across formats and repositories. This includes all forms of emerging technologies such as artificial intelligence (AI), machine learning assisted tagging, automated classification, and semantic content processing."
// Ours, printed from the slots below, name: "Run the process for content, from the first draft to the day it is deleted"
// Ours, printed from the slots below, definition: "Run the process for content, from the first draft to the day it is deleted, so that content, from the first draft to the day it is deleted comes out the same way each time, whoever does the work. What starts it is stated by the support case record and the project record. What it takes in is stated by the support case record, the project record, the postmortem record and the raw source record. The steps are stated by the content strategy decision. The rules it is held to are stated by the publication policy record and the access and retention decision. What comes out is stated by the knowledge article record and the publications record. Whether it goes right is seen from content intelligence, which activity 13.6.1.8 computes. Who answers for it is stated by the content strategy decision. It starts when the intake of a new business is finished, content intelligence shows a gap, a new term appears in content, the content strategy changes, a new kind of content is added, an obligation is added, a connection is added, the content systems of record are decided, a content audit falls due, another process asks for an article: Manage projects, Implement and maintain the enterprise quality management system, Sustain improvement or Assess KM capabilities, a question repeats, an article is drafted, an article's review date falls due or an article's retention ends. It reads the connection, support case, project, postmortem, product, marketing brand, raw source and obligation records. It is held to the decision rights, term engine (EE-095) for classification terms, content systems of record, naming and tagging standard, publication policy and access and retention records, the rule that an established term comes before a coined one, the rule that a person chooses the system of record and the rule that a box lives only on the Naive platform. The capabilities agent performs it. It writes the metric, glossary, knowledge sources, knowledge article and publications records. It records the content strategy, naming and tagging standard, content systems of record, access and retention and delete content decisions. It raises a content funding request, a content IT needs request and a request to fix non-compliance. It computes content intelligence and content audit."
export const e13_6: Element = {
  id: "13.6", level: 2, parent: E13,
  pcf_id: 21646,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: KnowledgeArticle, words: "content, from the first draft to the day it is deleted" }, {
    start: proposed([{ record: SupportCase }, { record: Project }], TEMPLATE_DRAFT),
    uses: proposed([{ record: SupportCase }, { record: Project }, { record: Postmortem }, { record: RawSource }], TEMPLATE_DRAFT),
    steps: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    rules: proposed([{ record: PublicationPolicy }, { decision: AccessAndRetentionDecision }], TEMPLATE_DRAFT),
    result: proposed([{ record: KnowledgeArticle }, { record: Publications }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("enable consistent reuse", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
