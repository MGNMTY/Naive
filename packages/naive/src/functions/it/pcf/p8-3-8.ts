// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_8, E8_3_8_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AccessReviewComputation } from "../../metamodel/owed-computations.ts";
import { AccessReview } from "../../metamodel/owed-records.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { AccessRequested, PersonChanged, PersonJoined, PersonLeft, QuarterlyReviewDue, RoleAdded, RoleChanged, RoleRemoved } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20756, name: "Manage IT user identity and authorization"
// APQC PCF 8.0, element 20756, definition: "The process of identifying, authenticating, and authorizing IT users to have access to applications, systems, IT components, or networks by associating user rights and restrictions with established identities."
export const e8_3_8: Element = {
  id: "8.3.8", level: 3, parent: E8_3,
  pcf_id: 20756,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Permission, type: "stored", place: "inside" },
    { record: Incident, type: "stored", place: "inside" },
    { record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: PersonChanged },
    { kind: "event", ref: PersonLeft },
    { kind: "event", ref: RoleAdded },
    { kind: "event", ref: RoleChanged },
    { kind: "event", ref: RoleRemoved },
    { kind: "request", ref: AccessRequested },
    { kind: "schedule", ref: QuarterlyReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to have access to applications , systems , IT components , or networks by associating user rights and restrictions with established identities", DEFINITION_CUE, 0.79),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20757, name: "Support integration of identity and authorization policies"
// APQC PCF 8.0, element 20757, definition: "Create and implement policies that integrate authorization policies with authorized profiles of users meant to access network resources."
export const e8_3_8_1: Element = {
  id: "8.3.8.1", level: 4, parent: E8_3_8,
  pcf_id: 20757,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("integrate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_3_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20758, name: "Manage IT user directory"
// APQC PCF 8.0, element 20758, definition: "Managing directory of user profiles and access requirements across different levels in the organization's IT network."
export const e8_3_8_2: Element = {
  id: "8.3.8.2", level: 4, parent: E8_3_8,
  pcf_id: 20758,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20759, name: "Manage IT user authorization"
// APQC PCF 8.0, element 20759, definition: "Managing the process of authorizing IT users to access applications, systems, IT components, or networks by associating user rights."
export const e8_3_8_3: Element = {
  id: "8.3.8.3", level: 4, parent: E8_3_8,
  pcf_id: 20759,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("authorizate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Delegation, source: E8_3_8 },
    { ref: DecisionRights, source: E8_3_8 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20760, name: "Manage IT user authentication mechanisms"
// APQC PCF 8.0, element 20760, definition: "Create and manage the process to authenticate IT users from user directory based on the internal policies."
export const e8_3_8_4: Element = {
  id: "8.3.8.4", level: 4, parent: E8_3_8,
  pcf_id: 20760,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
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

// APQC PCF 8.0, element 21691, name: "Implement multi-factor authentication (MFA)"
// APQC PCF 8.0, element 21691, definition: "Adopting MFA to ensure secure user authentication across all systems."
export const e8_3_8_4_1: Element = {
  id: "8.3.8.4.1", level: 5, parent: E8_3_8_4,
  pcf_id: 21691,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("authenticate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure secure user authentication across all systems", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21692, name: "Implement identity federation and single sign-on (SSO)"
// APQC PCF 8.0, element 21692, definition: "Integrating identity federation and SSO solutions to enhance user experience and security."
export const e8_3_8_4_2: Element = {
  id: "8.3.8.4.2", level: 5, parent: E8_3_8_4,
  pcf_id: 21692,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("federate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Permission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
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

// APQC PCF 8.0, element 20761, name: "Audit IT user identity and authorization systems"
// APQC PCF 8.0, element 20761, definition: "Examine the processes responsible for reviewing IT user identity and authorization."
export const e8_3_8_5: Element = {
  id: "8.3.8.5", level: 4, parent: E8_3_8,
  pcf_id: 20761,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E8_3_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20762, name: "Respond to IT information security and network breaches"
// APQC PCF 8.0, element 20762, definition: "Address any form of unauthorized network breach such as unauthorized access or usage of data, applications, services, networks, and/or devices. Identify the root cause and take corrective measures to resolve the breach."
export const e8_3_8_6: Element = {
  id: "8.3.8.6", level: 4, parent: E8_3_8,
  pcf_id: 20762,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Incident, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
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

// APQC PCF 8.0, element 20763, name: "Conduct penetration testing"
// APQC PCF 8.0, element 20763, definition: "Conduct penetration testing (pen test) through an authorized stimulated attack to identify security weakness in an IT environment by evaluating the system or network with various harmful techniques."
export const e8_3_8_7: Element = {
  id: "8.3.8.7", level: 4, parent: E8_3_8,
  pcf_id: 20763,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the design records penetration tests as evidence on controls; no output of this process is a control or a control test"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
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

// APQC PCF 8.0, element 20764, name: "Audit integration of user identity and authorization systems"
// APQC PCF 8.0, element 20764, definition: "Reviewing the processes responsible for integration of user identity and access authorization in order to confirm that all the required regulations are followed."
export const e8_3_8_8: Element = {
  id: "8.3.8.8", level: 4, parent: E8_3_8,
  pcf_id: 20764,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AccessReview, type: "computed", place: "inside", by: AccessReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("confirm that all the required regulations are followed", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
