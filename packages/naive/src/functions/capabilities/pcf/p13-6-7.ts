// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_6, E13_6_7 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AccessAndRetentionDecision, DeleteContentDecision } from "../../metamodel/owed-decisions.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { ArticleRetentionEnded, ArticleReviewDue } from "../../metamodel/owed-triggers.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";

// APQC PCF 8.0, element 21683, name: "Control delivered content"
// APQC PCF 8.0, element 21683, definition: "Controlling the use, evaluation, retention, and disposition of delivered content to ensure continued relevance, compliance, and value over time. Includes monitoring content quality and semantic coherence."
export const e13_6_7: Element = {
  id: "13.6.7", level: 3, parent: E13_6,
  pcf_id: 21683,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
    { record: DeleteContentDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ArticleReviewDue },
    { kind: "schedule", ref: ArticleRetentionEnded },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure continued relevance", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21686, name: "Evaluate content"
// APQC PCF 8.0, element 21686, definition: "Evaluating content usage, effectiveness, and relevance to inform updates, improvements, or retirement decisions."
export const e13_6_7_1: Element = {
  id: "13.6.7.1", level: 4, parent: E13_6_7,
  pcf_id: 21686,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to inform updates , improvements , or retirement decisions", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21687, name: "Archive content"
// APQC PCF 8.0, element 21687, definition: "Archiving content that is no longer actively used but must be retained to meet governance, legal, or historical requirements."
export const e13_6_7_2: Element = {
  id: "13.6.7.2", level: 4, parent: E13_6_7,
  pcf_id: 21687,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("archive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet governance", DEFINITION_CUE, 0.8, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21688, name: "Delete content"
// APQC PCF 8.0, element 21688, definition: "Deleting content that has reached the end of its retention period and is no longer required, in accordance with defined policies and controls."
export const e13_6_7_3: Element = {
  id: "13.6.7.3", level: 4, parent: E13_6_7,
  pcf_id: 21688,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("delete", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: DeleteContentDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_7 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
