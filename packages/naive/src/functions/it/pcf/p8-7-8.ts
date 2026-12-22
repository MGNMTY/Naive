// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_1_7, E8_2_5, E8_7, E8_7_8 } from "./handles.ts";
import { E13_5_3, E13_7_3, E13_8_4 } from "../../capabilities/pcf/handles.ts";
import { E6_5_1 } from "../../customer-service/pcf/handles.ts";
import { E5_2_1 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { AgentAskedForHelp, ConnectionFailed, PersonAskedForHelp } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20921, name: "Operate IT user support"
// APQC PCF 8.0, element 20921, definition: "Managing systematic user support functionality and capability through defined procedures. Determine, record, and monitor user requests. Execute issue/request resolution. Utilize escalation path when needed. Resolve issue/request."
export const e8_7_8: Element = {
  id: "8.7.8", level: 3, parent: E8_7,
  pcf_id: 20921,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ServiceRequest, type: "stored", place: "inside" },
    { record: Incident, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: PersonAskedForHelp },
    { kind: "request", ref: AgentAskedForHelp },
    { kind: "event", ref: ConnectionFailed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_1,"kind":"input"},{"to":E8_1_7,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_5_3,"kind":"input"},{"to":E6_5_1,"kind":"input"},{"to":E13_8_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20922, name: "Triage IT issues/requests"
// APQC PCF 8.0, element 20922, definition: "Evaluate and assign IT issues/requests accordingly to allow for the correct routing of IT issues to the relevant support teams."
export const e8_7_8_1: Element = {
  id: "8.7.8.1", level: 4, parent: E8_7_8,
  pcf_id: 20922,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.47), content: proposed("triage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Incident, type: "stored", place: "inside" },
    { record: ServiceRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to allow for the correct routing of IT issues to the relevant support teams", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20923, name: "Provide IT resolution capabilities"
// APQC PCF 8.0, element 20923, definition: "Providing the necessary skills and competencies required to efficiently provide IT resolution through the support structure."
export const e8_7_8_2: Element = {
  id: "8.7.8.2", level: 4, parent: E8_7_8,
  pcf_id: 20923,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.32), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportPolicy, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20925, name: "Manage IT user requests"
// APQC PCF 8.0, element 20925, definition: "Creating an effective plan and structure to address and resolve requests of IT users. Determine, record, and monitor user requests. Obtain information about the effectiveness and performance of the user request handling process from the IT users through various means."
export const e8_7_8_3: Element = {
  id: "8.7.8.3", level: 4, parent: E8_7_8,
  pcf_id: 20925,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: People, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20926, name: "Escalate IT requests"
// APQC PCF 8.0, element 20926, definition: "Follow processes and procedures to escalate IT requests to required levels for resolution or effective decision making when necessary."
export const e8_7_8_4: Element = {
  id: "8.7.8.4", level: 4, parent: E8_7_8,
  pcf_id: 20926,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("request", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20927, name: "Resolve IT issues/requests"
// APQC PCF 8.0, element 20927, definition: "Creating a structure to resolve issues/requests of IT services using different mechanisms."
export const e8_7_8_5: Element = {
  id: "8.7.8.5", level: 4, parent: E8_7_8,
  pcf_id: 20927,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20928, name: "Execute IT continuity and recovery action"
// APQC PCF 8.0, element 20928, definition: "Successfully implement preventive measures to manage IT risk of exposure to internal and external threats. Integrating the disciplines of Emergency Response, Crisis Management, Disaster Recovery (technology continuity) and Business Continuity for IT."
export const e8_7_8_6: Element = {
  id: "8.7.8.6", level: 4, parent: E8_7_8,
  pcf_id: 20928,
  verb: { generic: hole("not derived yet"), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: Service, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
