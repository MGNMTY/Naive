// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_5_4, E13_6, E13_6_4, E13_6_5 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ContentAuditComputation } from "../../metamodel/owed-computations.ts";
import { AccessAndRetentionDecision, ContentSystemsOfRecordDecision } from "../../metamodel/owed-decisions.ts";
import { ContentAudit } from "../../metamodel/owed-records.ts";
import { FixNonComplianceRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { ContentAuditDue, ContentSystemsOfRecordDecided } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { KnowledgeSources } from "../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 21663, name: "Manage content infrastructure"
// APQC PCF 8.0, element 21663, definition: "Managing the systems, tools, and repositories that support content storage, access, administration, and control across the content lifecycle. Consider AI supported content services (e.g., auto classification, semantic enrichment, embeddings stores, and knowledge graph infrastructure)."
export const e13_6_4: Element = {
  id: "13.6.4", level: 3, parent: E13_6,
  pcf_id: 21663,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KnowledgeSources, type: "stored", place: "inside" },
    { record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation },
    { record: FixNonComplianceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ContentSystemsOfRecordDecision, source: E13 },
    { ref: AccessAndRetentionDecision, source: E13 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ContentSystemsOfRecordDecided },
    { kind: "schedule", ref: ContentAuditDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_5,"kind":"mechanism"},{"to":E13_5_4,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 21664, name: "Set up and maintain systems of record and storage locations"
// APQC PCF 8.0, element 21664, definition: "Establishing and maintaining content repositories and systems of record to support secure storage, organization, access, and lifecycle management."
export const e13_6_4_1: Element = {
  id: "13.6.4.1", level: 4, parent: E13_6_4,
  pcf_id: 21664,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.58), content: proposed("set", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeSources, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ContentSystemsOfRecordDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support secure storage", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21665, name: "Implement and execute content administration responsibilities"
// APQC PCF 8.0, element 21665, definition: "Executing administrative activities required to manage content systems, permissions, structures, and configurations in accordance with defined standards and governance."
export const e13_6_4_2: Element = {
  id: "13.6.4.2", level: 4, parent: E13_6_4,
  pcf_id: 21665,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KnowledgeSources, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KnowledgeSources, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ContentSystemsOfRecordDecision, source: E13_6_4 },
    { ref: AccessAndRetentionDecision, source: E13_6_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21666, name: "Audit content compliance"
// APQC PCF 8.0, element 21666, definition: "Overseeing activities to verify that content complies with established standards, policies, and requirements across its lifecycle."
export const e13_6_4_3: Element = {
  id: "13.6.4.3", level: 4, parent: E13_6_4,
  pcf_id: 21666,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify that content complies with established standards , policies , and requirements across its lifecycle", DEFINITION_CUE, 0.96),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21667, name: "Plan content audits"
// APQC PCF 8.0, element 21667, definition: "Planning content audits by defining scope, criteria, timing, and responsibilities to assess compliance and effectiveness of content management practices."
export const e13_6_4_4: Element = {
  id: "13.6.4.4", level: 4, parent: E13_6_4,
  pcf_id: 21667,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21668, name: "Perform content audits"
// APQC PCF 8.0, element 21668, definition: "Conducting reviews of content to evaluate compliance with defined standards, controls, and retention requirements. Includes auditing for semantic accuracy, metadata completeness, and AI-readiness. Consider leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
export const e13_6_4_5: Element = {
  id: "13.6.4.5", level: 4, parent: E13_6_4,
  pcf_id: 21668,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContentAudit, type: "computed", place: "inside", by: ContentAuditComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: AccessAndRetentionDecision, source: E13_6_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21669, name: "Track content non-compliance resolution"
// APQC PCF 8.0, element 21669, definition: "Tracking identified content non-compliance issues and monitoring corrective actions to ensure timely resolution and adherence to content standards."
export const e13_6_4_6: Element = {
  id: "13.6.4.6", level: 4, parent: E13_6_4,
  pcf_id: 21669,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: FixNonComplianceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContentAudit, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure timely resolution", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};
