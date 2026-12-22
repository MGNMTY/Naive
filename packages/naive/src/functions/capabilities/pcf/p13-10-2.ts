// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_10, E13_10_2, E13_10_2_3 } from "./handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SustainabilityStatementDocument } from "../../metamodel/owed-documents.ts";
import { Relationship } from "../../metamodel/owed-records.ts";
import { SendStatementRequest, SustainabilityTrainingRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { PeriodEnded, SustainabilityQuestionAsked } from "../../metamodel/owed-triggers.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 21598, name: "Manage sustainability capability"
// APQC PCF 8.0, element 21598, definition: "Managing sustainability across the organization. Provide training, support, reporting, and oversight to the distributed sustainability efforts across functional units and support services."
export const e13_10_2: Element = {
  id: "13.10.2", level: 3, parent: E13_10,
  pcf_id: 21598,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SustainabilityStatementDocument, type: "compiled", place: "inside" },
    { record: SustainabilityTrainingRequest, type: "stored", place: "inside" },
    { record: SendStatementRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "request", ref: SustainabilityQuestionAsked },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21599, name: "Provide sustainability training"
// APQC PCF 8.0, element 21599, definition: "Providing sustainability training and awareness. Plan, prepare, and oversee delivery of sustainability education and enablement activities."
export const e13_10_2_1: Element = {
  id: "13.10.2.1", level: 4, parent: E13_10_2,
  pcf_id: 21599,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: hole("the process lists readings, relationships and money, and none of them says who needs training or in what"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21600, name: "Provide sustainability support"
// APQC PCF 8.0, element 21600, definition: "Providing support for sustainability activities. Augment functional units and support teams with coaching, mentoring, and SME capacity to perform sustainability projects and activities."
export const e13_10_2_2: Element = {
  id: "13.10.2.2", level: 4, parent: E13_10_2,
  pcf_id: 21600,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SendStatementRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: SustainabilityStatementDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21601, name: "Perform sustainability reporting"
// APQC PCF 8.0, element 21601, definition: "Conducting and supporting sustainability reporting. Collect, analyze, and report sustainability performance to requirements. Align reporting across functional units and support teams."
export const e13_10_2_3: Element = {
  id: "13.10.2.3", level: 4, parent: E13_10_2,
  pcf_id: 21601,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21602, name: "Measure sustainability performance"
// APQC PCF 8.0, element 21602, definition: "Measuring sustainability performance. Setup, collect, and validate sustainability data. Conduct audits and inspections. Evaluate results to requirements and targets. Identify and track resolution of gaps and variances."
export const e13_10_2_3_1: Element = {
  id: "13.10.2.3.1", level: 5, parent: E13_10_2_3,
  pcf_id: 21602,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21603, name: "Prepare sustainability statements"
// APQC PCF 8.0, element 21603, definition: "Preparing sustainability statements. Given the multitude of potential audiences for reporting, alignment and consistency of sustainability statements provides clarity and reusability for those audiences."
export const e13_10_2_3_2: Element = {
  id: "13.10.2.3.2", level: 5, parent: E13_10_2_3,
  pcf_id: 21603,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
