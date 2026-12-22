// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_4, E8_4_4 } from "./handles.ts";
import { E13_6_4, E13_6_5, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { InformationHealthComputation } from "../../metamodel/owed-computations.ts";
import { InformationHealth, SystemOfRecord } from "../../metamodel/owed-records.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { ConnectionFailed, SyncCadencePassed } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 20779, name: "Manage business information"
// APQC PCF 8.0, element 20779, definition: "Creating strategies to administer information and content. Understand the needs of the organization for information and content management. Realize the role of IT services for implementing the overall business strategy. Assess the implications of new technologies for managing information and content. Identify and prioritize the most effective and efficient actions for managing information and content."
export const e8_4_4: Element = {
  id: "8.4.4", level: 3, parent: E8_4,
  pcf_id: 20779,
  verb: { generic: hole("not derived yet"), content: proposed("informate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SystemOfRecord, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: SyncCadencePassed },
    { kind: "event", ref: ConnectionFailed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_7,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E2_1_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20780, name: "Monitor and control business information"
// APQC PCF 8.0, element 20780, definition: "Defining the rules, diction, and logic that make up the framework of the organization's information architecture. Monitoring and controlling information attributes that flow through the IT framework."
export const e8_4_4_1: Element = {
  id: "8.4.4.1", level: 4, parent: E8_4_4,
  pcf_id: 20780,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SystemOfRecord, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20781, name: "Maintain business information feeds and repositories"
// APQC PCF 8.0, element 20781, definition: "Maintain information feedstock along with IT hardware and software needed for storage, access, and retrieval of business information."
export const e8_4_4_2: Element = {
  id: "8.4.4.2", level: 4, parent: E8_4_4,
  pcf_id: 20781,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20782, name: "Perform internal usage audits"
// APQC PCF 8.0, element 20782, definition: "Verification of information access and usage through regular reports on organizational performance."
export const e8_4_4_3: Element = {
  id: "8.4.4.3", level: 4, parent: E8_4_4,
  pcf_id: 20782,
  verb: { generic: hole("not derived yet"), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Permission, place: "inside" },
    { record: SystemOfRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20783, name: "Implement and administer business information access"
// APQC PCF 8.0, element 20783, definition: "Implement and manage the process for accessing information including issues related to copyright, open source, privacy, and security."
export const e8_4_4_4: Element = {
  id: "8.4.4.4", level: 4, parent: E8_4_4,
  pcf_id: 20783,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InformationHealth, type: "computed", place: "inside", by: InformationHealthComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Permission, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
