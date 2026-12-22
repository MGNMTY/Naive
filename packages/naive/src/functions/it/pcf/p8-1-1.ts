// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_1, E8_1_5, E8_2_4, E8_5_1, E8_5_3, E8_6_1, E8_6_2, E8_7_1, E8_7_2, E8_7_5 } from "./handles.ts";
import { E6_1_5 } from "../../customer-service/pcf/handles.ts";
import { E2_3_1 } from "../../products/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_2, E1_2_8 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItCustomerCapabilityComputation } from "../../metamodel/owed-computations.ts";
import { VenturePhaseControl } from "../../metamodel/owed-controls.ts";
import { ItCustomerCapability } from "../../metamodel/owed-records.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { AgentRoleJoined, AgentRoleLeft, IntakeFinished, PersonJoined, PersonLeft } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20609, name: "Understand IT customer needs"
// APQC PCF 8.0, element 20609, definition: "Assessing the customer communities along with current IT operational capabilities and usage."
export const e8_1_1: Element = {
  id: "8.1.1", level: 3, parent: E8_1,
  pcf_id: 20609,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Service, type: "stored", place: "inside" },
    { record: ItCustomerCapability, type: "computed", place: "inside", by: ItCustomerCapabilityComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: VenturePhaseControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: PersonLeft },
    { kind: "event", ref: AgentRoleJoined },
    { kind: "event", ref: AgentRoleLeft },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E6_1_5,"kind":"input"},{"to":E8_1_5,"kind":"input"},{"to":E8_2_4,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_5_3,"kind":"input"},{"to":E8_6_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E8_7_5,"kind":"input"},{"to":E1_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 20610, name: "Understand IT customer communities"
// APQC PCF 8.0, element 20610, definition: "Interacting with IT customers to understand the IT needs through a collaborative community through involvement, connection, and informed communication."
export const e8_1_1_1: Element = {
  id: "8.1.1.1", level: 4, parent: E8_1_1,
  pcf_id: 20610,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.39), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20611, name: "Assess IT customer operational capabilities"
// APQC PCF 8.0, element 20611, definition: "Evaluate the ability of the group of staff dependent on information technology, to align resources and critical processes according to organizational vision being able to deliver effectively and efficiently."
export const e8_1_1_2: Element = {
  id: "8.1.1.2", level: 4, parent: E8_1_1,
  pcf_id: 20611,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItCustomerCapability, type: "computed", place: "inside", by: ItCustomerCapabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
