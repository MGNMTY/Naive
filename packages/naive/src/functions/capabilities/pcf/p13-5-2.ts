// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13_1_5, E13_4_1, E13_4_2, E13_5, E13_5_1, E13_5_2, E13_8_11 } from "./handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { KmAssessmentComputation } from "../../metamodel/owed-computations.ts";
import { KmAssessment } from "../../metamodel/owed-records.ts";
import { ArticleGapRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { KmReviewDue, SupportQuestionRepeated } from "../../metamodel/owed-triggers.ts";
import { Glossary } from "../../../records/types/glossary.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { WhereUsed } from "../../../records/types/where-used.record.ts";

// APQC PCF 8.0, element 11096, name: "Assess KM capabilities"
// APQC PCF 8.0, element 11096, definition: "Assessing the maturity of the existing initiatives in knowledge management, and evaluating existing KM approaches. Identify the gaps and needs in order to enhance the existing KM approaches. Develop and implement new KM approaches."
export const e13_5_2: Element = {
  id: "13.5.2", level: 3, parent: E13_5,
  pcf_id: 11096,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KmAssessment, type: "computed", place: "inside", by: KmAssessmentComputation },
    { record: ArticleGapRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: WhereUsed, place: "inside" },
    { record: Glossary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: KmReviewDue },
    { kind: "event", ref: SupportQuestionRepeated },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("enhance the existing KM approaches", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_5_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_2,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11110, name: "Assess maturity of existing KM initiatives"
// APQC PCF 8.0, element 11110, definition: "Evaluating if initiatives are effective or should be discarded. Design a framework for assessing maturity, typically from Level 1 (undefined), Level 2 (repeatable), Level 3 (defined), and Level 4 (managed) through Level 5 (optimized)."
export const e13_5_2_1: Element = {
  id: "13.5.2.1", level: 4, parent: E13_5_2,
  pcf_id: 11110,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmAssessment, type: "computed", place: "inside", by: KmAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: WhereUsed, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11111, name: "Evaluate existing KM approaches"
// APQC PCF 8.0, element 11111, definition: "Evaluating existing procedures, policies, and guidelines for knowledge management. Study and examine the organization's approach against industry best practices by benchmarking, competitive analysis, etc."
export const e13_5_2_2: Element = {
  id: "13.5.2.2", level: 4, parent: E13_5_2,
  pcf_id: 11111,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmAssessment, type: "computed", place: "inside", by: KmAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: WhereUsed, place: "inside" },
    { record: Glossary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11112, name: "Identify gaps and needs"
// APQC PCF 8.0, element 11112, definition: "Assessing the KM approach evaluations in order to identify any gaps or needs. Compare the performance of the KM approach against the desired or expected performance, as well as against the standard knowledge management industry approach."
export const e13_5_2_3: Element = {
  id: "13.5.2.3", level: 4, parent: E13_5_2,
  pcf_id: 11112,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ArticleGapRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: KmAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
