// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_7, E8_7_6 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { OperationsHealthComputation } from "../../metamodel/owed-computations.ts";
import { OperationsHealth } from "../../metamodel/owed-records.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { CheckFailed, ExportRequested, JobMissed, ProbeFailed } from "../../metamodel/owed-triggers.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Service } from "../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20905, name: "Develop and manage service delivery operations"
// APQC PCF 8.0, element 20905, definition: "Developing and managing different delivery services using service delivery systems for operational activities within the IT function in order to achieve organizations goal."
export const e8_7_6: Element = {
  id: "8.7.6", level: 3, parent: E8_7,
  pcf_id: 20905,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Incident, type: "stored", place: "inside" },
    { record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProbeFailed },
    { kind: "event", ref: CheckFailed },
    { kind: "event", ref: JobMissed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20906, name: "Operate and monitor online systems"
// APQC PCF 8.0, element 20906, definition: "Operating and defining methodology of assessment for measuring and monitoring performance of online systems against its expected result."
export const e8_7_6_1: Element = {
  id: "8.7.6.1", level: 4, parent: E8_7_6,
  pcf_id: 20906,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20907, name: "Run and monitor batch job schedule"
// APQC PCF 8.0, element 20907, definition: "Operate and monitor the application of scheduling batch jobs to be run in the background at a certain date and time."
export const e8_7_6_2: Element = {
  id: "8.7.6.2", level: 4, parent: E8_7_6,
  pcf_id: 20907,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("run", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Service, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20908, name: "Manage service delivery workloads"
// APQC PCF 8.0, element 20908, definition: "Analyze and manage workload needs in relation to service delivery. Plan resources and mechanism around those workload needs so that services could be delivered smoothly."
export const e8_7_6_3: Element = {
  id: "8.7.6.3", level: 4, parent: E8_7_6,
  pcf_id: 20908,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20909, name: "Manage infrastructure performance and capacity"
// APQC PCF 8.0, element 20909, definition: "Managing the performance and capacity of infrastructure by using key performance indicators to routinely track the performance and capacity levels. Review performance. Evaluate the efficiency and effectiveness of the infrastructure."
export const e8_7_6_4: Element = {
  id: "8.7.6.4", level: 4, parent: E8_7_6,
  pcf_id: 20909,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20910, name: "Respond to unplanned operational issues"
// APQC PCF 8.0, element 20910, definition: "Addressing to an issue in operational activities within the IT function, that occur outside of normal routine or preventative maintenance."
export const e8_7_6_5: Element = {
  id: "8.7.6.5", level: 4, parent: E8_7_6,
  pcf_id: 20910,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: OperationsHealth, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20911, name: "Produce and distribute output media"
// APQC PCF 8.0, element 20911, definition: "Identify and introduce resources to display output in a viewable form to key decision makers and evaluators."
export const e8_7_6_6: Element = {
  id: "8.7.6.6", level: 4, parent: E8_7_6,
  pcf_id: 20911,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the design says exports produced on request, and the process lists only incidents and operations health"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("the design does not say what an export is made from"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: ExportRequested }], CONTRACT_CHOICE),
  conditions: hole("not derived yet"),
  purpose: proposed("to display output in a viewable form to key decision makers and evaluators", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20912, name: "Monitor IT infrastructure security"
// APQC PCF 8.0, element 20912, definition: "Identifying, examining, and recognizing any flaw or breach in security of IT infrastructure. Ensure that protocols and guidelines for individual IT components are being followed and there is no misuse of information and breach of individual or organizational privacy."
export const e8_7_6_7: Element = {
  id: "8.7.6.7", level: 4, parent: E8_7_6,
  pcf_id: 20912,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20913, name: "Manage IT infrastructure/data recovery"
// APQC PCF 8.0, element 20913, definition: "Managing resources of IT infrastructure and their recovery capacity. Manage storage, computer hardware, software, and infrastructure resources that can be stored as inventory or provided by the organization as needed. Managing backup/recovery for IT services and solutions. Use a backup system or application."
export const e8_7_6_8: Element = {
  id: "8.7.6.8", level: 4, parent: E8_7_6,
  pcf_id: 20913,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Incident, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
