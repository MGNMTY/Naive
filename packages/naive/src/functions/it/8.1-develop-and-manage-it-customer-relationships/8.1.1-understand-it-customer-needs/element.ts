import { BUSINESS } from "../../../../core/element-id.ts";
import { E6_1_5 } from "../../../customer-service/handles.ts";
import { E8_1, E8_1_1_2, E8_1_5, E8_2_4, E8_5_1, E8_5_3, E8_6_1, E8_6_2, E8_7_1, E8_7_2, E8_7_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { NeedTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../products/handles.ts";
import { E5_1_2, E5_3_1 } from "../../../service-delivery/handles.ts";
import { IntakeFinished, ItAgent, ItCustomerCapability, ItCustomerCapabilityComputation, PersonJoined, PersonLeft, VenturePhaseControl } from "../../../shared/owed.ts";
import { E1_2_2, E1_2_8 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { ItCustomerNeed } from "../../../../records/types/it-customer-need.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";

const AgentRoleJoined = owed("agent-role-joined", "trigger", "an event with no module yet", "an agent role joins");
const AgentRoleLeft = owed("agent-role-left", "trigger", "an event with no module yet", "an agent role leaves");

// APQC PCF 8.0, element 20609, name: "Understand IT customer needs"
// APQC PCF 8.0, element 20609, definition: "Assessing the customer communities along with current IT operational capabilities and usage."
// Ours, printed from the slots below, name: "Understand each need of the people and agents who use IT today"
// Ours, printed from the slots below, definition: "Understand each need of the people and agents who use IT today, so that the business can tell which needs of the people and agents who use IT today are worth meeting, and when one has been met. Who has it is stated by the service record. What is lacking is stated by it customer capability, which activity 8.1.1.2 computes. Whether it is needed or wanted is stated by nothing, because no record says whether something a user of IT lacks is needed or only wanted. How often it is felt, and what it costs, is stated by the service request record and the incident record. How it is met today is stated by the service record and the permission record. That it is real is shown by the service request record and the incident record. What would count as met is stated by the service level record. It starts when the intake of a new business is finished, a person joins, a person leaves, an agent role joins or an agent role leaves. It reads the people, team plan, connection, permission and service request records. It is held to the venture phase record. The IT agent performs it. It writes the service, it customer need and employee communication records. It computes it customer capability."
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
    met_when: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Service, type: "stored", place: "inside" },
    { record: ItCustomerCapability, type: "computed", place: "inside", by: ItCustomerCapabilityComputation },
    { record: ItCustomerNeed, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed", "stored"], VIEW_DRAFT),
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
