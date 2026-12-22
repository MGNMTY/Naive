// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_4, E13_4_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ChangeAdoptionComputation } from "../../metamodel/owed-computations.ts";
import { ChangeReportDocument } from "../../metamodel/owed-documents.ts";
import { ChangeAdoption, ChangePlan } from "../../metamodel/owed-records.ts";
import { ItChangeRequest, ReviseProcessRequest, RoleTransitionRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { ChangeDesignAccepted } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Process } from "../../../records/types/process.record.ts";

// APQC PCF 8.0, element 11136, name: "Implement change"
// APQC PCF 8.0, element 11136, definition: "Effectuating the change within the desired impact areas of the organization. Ensure adequate commitment from all corners of the organization for the desired change. Create support structures. Refashion all processes deemed necessary. Observe the progress."
export const e13_4_3: Element = {
  id: "13.4.3", level: 3, parent: E13_4,
  pcf_id: 11136,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: ChangeAdoption, type: "computed", place: "inside", by: ChangeAdoptionComputation },
    { record: ChangeReportDocument, type: "compiled", place: "inside" },
    { record: ReviseProcessRequest, type: "stored", place: "inside" },
    { record: ItChangeRequest, type: "stored", place: "inside" },
    { record: RoleTransitionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangeDesignAccepted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11160, name: "Create commitment for improvement/change"
// APQC PCF 8.0, element 11160, definition: "Kindling an organization wide commitment for effectuating the change. Effectively communicate the advantages of the desired change. Personalize the pitch for change."
export const e13_4_3_1: Element = {
  id: "13.4.3.1", level: 4, parent: E13_4_3,
  pcf_id: 11160,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangePlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_4_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11161, name: "Reengineer business processes and systems"
// APQC PCF 8.0, element 11161, definition: "Restructuring, redesigning, repurposing, and/or retrofitting existing business processes, activities, and frameworks in order to effectuate the desired change. Review pertinent processes from the ground up by starting with the desired result. (Build on Select a process improvement methodology [11138] to create business processes that perfectly fit with the road map for change.)"
export const e13_4_3_2: Element = {
  id: "13.4.3.2", level: 4, parent: E13_4_3,
  pcf_id: 11161,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("reengineer", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ReviseProcessRequest, type: "stored", place: "inside" },
    { record: ItChangeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("effectuate the desired change", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11162, name: "Support transition to new roles or exit strategies for incumbents"
// APQC PCF 8.0, element 11162, definition: "Supporting the transition of personnel to new roles and the dismissal of any existing employees, necessitated for the desired change. Create an on-boarding process for seamlessly transitioning personnel to new roles. Offer orientation and training. Address any concerns. Create a structured procedure for the discharge of incumbents from their positions."
export const e13_4_3_3: Element = {
  id: "13.4.3.3", level: 4, parent: E13_4_3,
  pcf_id: 11162,
  verb: { generic: hole("not derived yet"), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RoleTransitionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ChangePlan, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11163, name: "Monitor change"
// APQC PCF 8.0, element 11163, definition: "Monitoring activities in the change process in order to assess the performance of individual agents and the process as a whole. Oversee the implementation of activities needed for effectuating the change. Track the pace, impact, enthusiasm, reaction, and feedback over the change process."
export const e13_4_3_4: Element = {
  id: "13.4.3.4", level: 4, parent: E13_4_3,
  pcf_id: 11163,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeAdoption, type: "computed", place: "inside", by: ChangeAdoptionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("assess the performance of individual agents", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20146, name: "Report on change"
// APQC PCF 8.0, element 20146, definition: "Reporting on the outcome of the change. Document changes and the impact those changes had on critical assets. Share findings with those within the target audience: those impacted by the change, change champions, stakeholders, etc."
export const e13_4_3_5: Element = {
  id: "13.4.3.5", level: 4, parent: E13_4_3,
  pcf_id: 20146,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangePlan, place: "inside" },
    { record: ChangeAdoption, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
