import { E8_3_8 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20759, name: "Manage IT user authorization"
// APQC PCF 8.0, element 20759, definition: "Managing the process of authorizing IT users to access applications, systems, IT components, or networks by associating user rights."
// Ours, printed from the slots below, name: "Answer each request for access to a company system"
// Ours, printed from the slots below, definition: "Answer each request for access to a company system, so that whoever asks for access to a company system gets a fair answer in time. Who asks is stated by the service request record. What is asked is stated by the service request record. What entitles them to it is stated by the team plan record and the delegation record. Who may answer it is stated by the delegation record and the decision rights record. By when it is answered is stated by the service request record. The answer, and why, is stated by the permission record. It starts when a person joins, a person changes, a person leaves, a role is added, a role changes, a role is removed, a service request asks for access or the quarterly review falls due. It reads the people, team plan, connection, service request and permission records. It is held to the delegation and decision rights records. The IT agent performs it. It writes the permission record."
export const e8_3_8_3: Element = {
  id: "8.3.8.3", level: 4, parent: E8_3_8,
  pcf_id: 20759,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceRequest, words: "access to a company system" }, {
    asker: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    asked: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: TeamPlan }, { record: Delegation }], TEMPLATE_DRAFT),
    answered_by: proposed([{ record: Delegation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    due: proposed({ record: ServiceRequest }, TEMPLATE_DRAFT),
    answer: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
