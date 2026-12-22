// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_1, E8_1_7 } from "./handles.ts";
import { E13_1_5, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItServicePerformanceComputation } from "../../metamodel/owed-computations.ts";
import { BreachActionDecision } from "../../metamodel/owed-decisions.ts";
import { ItPerformanceReportDocument } from "../../metamodel/owed-documents.ts";
import { ItServiceLevel, ItServicePerformance } from "../../metamodel/owed-records.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { ItServiceLevelBreached, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 20648, name: "Analyze service performance"
// APQC PCF 8.0, element 20648, definition: "Proactively manage IT service levels against IT customer requirements."
export const e8_1_7: Element = {
  id: "8.1.7", level: 3, parent: E8_1,
  pcf_id: 20648,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ItServicePerformance, type: "computed", place: "inside", by: ItServicePerformanceComputation },
    { record: BreachActionDecision, type: "stored", place: "inside" },
    { record: ItPerformanceReportDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ItServiceLevelBreached },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E5_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20649, name: "Assess SLA compliance"
// APQC PCF 8.0, element 20649, definition: "Gather data from each service target defined in an SLA for a time segment or review period to evaluate an overall performance percentage."
export const e8_1_7_1: Element = {
  id: "8.1.7.1", level: 4, parent: E8_1_7,
  pcf_id: 20649,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItServicePerformance, type: "computed", place: "inside", by: ItServicePerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to evaluate an overall performance percentage", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20650, name: "Triage SLA compliance issues"
// APQC PCF 8.0, element 20650, definition: "Prioritizing SLA compliance issues and plan for remediation."
export const e8_1_7_2: Element = {
  id: "8.1.7.2", level: 4, parent: E8_1_7,
  pcf_id: 20650,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("triage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BreachActionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServicePerformance, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20647, name: "Collect feedback about IT products and services"
// APQC PCF 8.0, element 20647, definition: "Collecting customer feedback about IT products and services effectiveness based on overall satisfaction. The data is collected through surveys, customer responses, and feedbacks based on the delivered products/services."
export const e8_1_7_3: Element = {
  id: "8.1.7.3", level: 4, parent: E8_1_7,
  pcf_id: 20647,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20938, name: "Synthesize and distribute IT performance information"
// APQC PCF 8.0, element 20938, definition: "Providing stakeholders with collected IT performance measures for further development based on evaluation."
export const e8_1_7_4: Element = {
  id: "8.1.7.4", level: 4, parent: E8_1_7,
  pcf_id: 20938,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.47), content: proposed("synthesize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItPerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServicePerformance, place: "inside" },
    { record: BreachActionDecision, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
