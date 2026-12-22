// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_1, E8_1_1_2, E8_1_5, E8_2_4, E8_5_1, E8_5_3, E8_6_1, E8_6_2, E8_7_1, E8_7_2, E8_7_5 } from "./handles.ts";
import { E6_1_5 } from "../../customer-service/pcf/handles.ts";
import { E2_3_1 } from "../../products/pcf/handles.ts";
import { E5_1_2, E5_3_1 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_2, E1_2_8 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CapabilityTemplate, ClassificationTemplate, NeedTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItCustomerCapabilityComputation = owed("it-customer-capability", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const RelationshipMechanismDecision = owed("relationship-mechanism", "decision", "a decision kind with no module yet", "relationship mechanism");
const ItCustomerCapability = owed("it-customer-capability", "record-type", "a derived record type with no module yet");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const AgentRoleJoined = owed("agent-role-joined", "trigger", "an event with no module yet", "an agent role joins");
const AgentRoleLeft = owed("agent-role-left", "trigger", "an event with no module yet", "an agent role leaves");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const PersonJoined = owed("person-joined", "trigger", "an event with no module yet", "a person joins");
const PersonLeft = owed("person-left", "trigger", "an event with no module yet", "a person leaves");

// APQC PCF 8.0, element 20609, name: "Understand IT customer needs"
// APQC PCF 8.0, element 20609, definition: "Assessing the customer communities along with current IT operational capabilities and usage."
// Ours, printed from the slots below, name: "Understand each need of the people and agents who use IT today"
// Ours, printed from the slots below, definition: "Understand each need of the people and agents who use IT today, so that the business can tell which needs of the people and agents who use IT today are worth meeting, and when one has been met. Who has it is stated by the service record. What is lacking is stated by it customer capability, which activity 8.1.1.2 computes. Whether it is needed or wanted is stated by nothing, because no record says whether something a user of IT lacks is needed or only wanted. How often it is felt, and what it costs, is stated by the service request record and the incident record. How it is met today is stated by the service record and the permission record. That it is real is shown by the service request record and the incident record. What would count as met is stated by the it service level record. It starts when the intake of a new business is finished, a person joins, a person leaves, an agent role joins or an agent role leaves. It reads the people, team plan, connection, permission and service request records. It is held to the venture phase record. The IT agent performs it. It writes the service record. It computes it customer capability."
export const e8_1_1: Element = {
  id: "8.1.1", level: 3, parent: E8_1,
  pcf_id: 20609,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.5), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(NeedTemplate, { of: Service, words: "the people and agents who use IT today" }, {
    who: proposed({ record: Service }, TEMPLATE_DRAFT),
    lack: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
    kind: proposed({ none: "no record says whether something a user of IT lacks is needed or only wanted" }, TEMPLATE_DRAFT),
    weight: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    met_today: proposed([{ record: Service }, { record: Permission }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    met_when: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E5_3_1,"kind":"input"},{"to":E6_1_5,"kind":"input"},{"to":E8_1_5,"kind":"input"},{"to":E8_2_4,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E8_5_3,"kind":"input"},{"to":E8_6_1,"kind":"input"},{"to":E8_6_2,"kind":"input"},{"to":E8_7_1,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E8_7_5,"kind":"input"},{"to":E1_2_2,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 20610, name: "Understand IT customer communities"
// APQC PCF 8.0, element 20610, definition: "Interacting with IT customers to understand the IT needs through a collaborative community through involvement, connection, and informed communication."
// Ours, printed from the slots below, name: "Work out the classification of IT users"
// Ours, printed from the slots below, definition: "Work out the classification of IT users, so that two people put the same IT users in the same group. The groups are stated by the service record. Which group is part of which is stated by the org unit record. What puts a thing in a group is stated by the service record and the team plan record. Who relies on it is stated by the relationship mechanism decision and the it service level record. It is changed only by the decision rights record. It starts when the intake of a new business is finished, a person joins, a person leaves, an agent role joins or an agent role leaves. It reads the people, team plan and connection records. It is held to the venture phase record. The IT agent performs it. It writes the service record."
export const e8_1_1_1: Element = {
  id: "8.1.1.1", level: 4, parent: E8_1_1,
  pcf_id: 20610,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.39), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Service, words: "IT users" }, {
    groups: proposed({ record: Service }, TEMPLATE_DRAFT),
    order: proposed({ record: OrgUnit }, TEMPLATE_DRAFT),
    test: proposed([{ record: Service }, { record: TeamPlan }], TEMPLATE_DRAFT),
    used_by: proposed([{ decision: RelationshipMechanismDecision }, { record: ItServiceLevel }], TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20611, name: "Assess IT customer operational capabilities"
// APQC PCF 8.0, element 20611, definition: "Evaluate the ability of the group of staff dependent on information technology, to align resources and critical processes according to organizational vision being able to deliver effectively and efficiently."
// Ours, printed from the slots below, name: "Assess the capability for using IT in each group's work"
// Ours, printed from the slots below, definition: "Assess the capability for using IT in each group's work, so that the business can do what using IT in each group's work asks of it when it is needed. What it lets the business do is stated by the service record. How well it can do it today is stated by it customer capability, which activity 8.1.1.2 computes. How well it needs to is stated by the team plan record. It rests on the people record, the service record and the permission record. What the shortfall costs is stated by the incident record. Who answers for it is stated by the service record. It starts when the service record is written. It reads the service, permission and service request records. It is held to the venture phase record. The IT agent performs it. It computes it customer capability."
export const e8_1_1_2: Element = {
  id: "8.1.1.2", level: 4, parent: E8_1_1,
  pcf_id: 20611,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: Service, words: "using IT in each group's work" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    level: proposed({ computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }, TEMPLATE_DRAFT),
    needed: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: People }, { record: Service }, { record: Permission }], TEMPLATE_DRAFT),
    shortfall: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItCustomerCapability, type: "computed", place: "inside", by: ItCustomerCapabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
