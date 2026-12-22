// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3, E8_3_1, E8_3_2, E8_3_3, E8_3_6 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_1_5, E13_3_3, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E9_8_3 } from "../../finance/pcf/handles.ts";
import { E11_1_2, E11_2_2, E11_3_1, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItComplianceStatusComputation } from "../../metamodel/owed-computations.ts";
import { ItComplianceStatus } from "../../metamodel/owed-records.ts";
import { ControlTestRequest, CorrectiveActionRequest } from "../../metamodel/owed-requests.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { AuditorAsked, ControlTestDue } from "../../metamodel/owed-triggers.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 20743, name: "Conduct and analyze IT compliance assessments"
// APQC PCF 8.0, element 20743, definition: "Evaluate and analyze the IT environment for the compliance of industry regulations and government legislation. Ensure that IT capability and resources meet the set standards."
export const e8_3_6: Element = {
  id: "8.3.6", level: 3, parent: E8_3,
  pcf_id: 20743,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation },
    { record: ControlTestRequest, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Audit, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ControlTestDue },
    { kind: "request", ref: AuditorAsked },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E9_8_3,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E8_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20744, name: "Conduct projects to enhance IT compliance and remediate risk"
// APQC PCF 8.0, element 20744, definition: "Conducting projects in order to enhance set standards, established guidelines, and risk preventive measures for IT risk and resilience."
export const e8_3_6_1: Element = {
  id: "8.3.6.1", level: 4, parent: E8_3_6,
  pcf_id: 20744,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CorrectiveActionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItComplianceStatus, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance IT compliance and remediate risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20745, name: "Conduct IT compliance control auditing of internal and external services"
// APQC PCF 8.0, element 20745, definition: "Examine compliance control systems and tools implemented for internal and external IT services."
export const e8_3_6_2: Element = {
  id: "8.3.6.2", level: 4, parent: E8_3_6,
  pcf_id: 20745,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ControlTestRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20746, name: "Perform IT compliance reporting"
// APQC PCF 8.0, element 20746, definition: "Execute IT compliance reporting in order to review processes, standards, regulations, and laws are followed as laid out by the regulatory bodies."
export const e8_3_6_3: Element = {
  id: "8.3.6.3", level: 4, parent: E8_3_6,
  pcf_id: 20746,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("comply", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20747, name: "Identify and escalate IT compliance issues and remediation requirements"
// APQC PCF 8.0, element 20747, definition: "Identify and escalate issues related to IT compliance to ensure that corrective measures are taken."
export const e8_3_6_4: Element = {
  id: "8.3.6.4", level: 4, parent: E8_3_6,
  pcf_id: 20747,
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CorrectiveActionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItComplianceStatus, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that corrective measures are taken", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20748, name: "Support external audits and reports"
// APQC PCF 8.0, element 20748, definition: "Supporting audits and reports through external resources. This process requires the organization to follow all the regulations set forth by external auditors."
export const e8_3_6_5: Element = {
  id: "8.3.6.5", level: 4, parent: E8_3_6,
  pcf_id: 20748,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Audit, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
