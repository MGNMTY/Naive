// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_6, E13_6_6, E13_6_7 } from "./handles.ts";
import { E12_5_5 } from "../../external-relationships/pcf/handles.ts";
import { E7_8_3 } from "../../human-capital/pcf/handles.ts";
import { E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AccessAndRetentionDecision } from "../../metamodel/owed-decisions.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { ArticleDrafted } from "../../metamodel/owed-triggers.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../records/types/publications.record.ts";

// APQC PCF 8.0, element 21679, name: "Deliver approved content"
// APQC PCF 8.0, element 21679, definition: "Delivering approved content to intended audiences through appropriate channels, repositories, or platforms in accordance with defined standards and controls."
export const e13_6_6: Element = {
  id: "13.6.6", level: 3, parent: E13_6,
  pcf_id: 21679,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Publications, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: AccessAndRetentionDecision, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ArticleDrafted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_7,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E7_8_3,"kind":"input"},{"to":E12_5_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21680, name: "Assess and approve content"
// APQC PCF 8.0, element 21680, definition: "Reviewing content to confirm accuracy, quality, compliance, and readiness prior to approval for distribution or use."
export const e13_6_6_1: Element = {
  id: "13.6.6.1", level: 4, parent: E13_6_6,
  pcf_id: 21680,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_6_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21681, name: "Publish approved content"
// APQC PCF 8.0, element 21681, definition: "Publishing approved content to designated locations or channels to make it available to intended users."
export const e13_6_6_2: Element = {
  id: "13.6.6.2", level: 4, parent: E13_6_6,
  pcf_id: 21681,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.45), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Publications, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeArticle, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_6_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make it available to intended users", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21682, name: "Store approved content"
// APQC PCF 8.0, element 21682, definition: "Storing approved content in designated repositories to support controlled access, retrieval, and lifecycle management."
export const e13_6_6_3: Element = {
  id: "13.6.6.3", level: 4, parent: E13_6_6,
  pcf_id: 21682,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("store", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeArticle, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support controlled access", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
