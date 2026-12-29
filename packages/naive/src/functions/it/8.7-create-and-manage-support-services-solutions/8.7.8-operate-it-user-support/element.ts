import { E13_5_3, E13_7_3, E13_8_4 } from "../../../capabilities/handles.ts";
import { E6_5_1 } from "../../../customer-service/handles.ts";
import { E8_1_7, E8_2_5, E8_7, E8_7_5_10 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_2_1 } from "../../../service-delivery/handles.ts";
import { ConnectionFailed, ItAgent, ItSupportModelDecision, SupportDemandComputation } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { UserAccount } from "../../../../records/types/user-account.record.ts";
import { SystemTest } from "../../../../records/types/system-test.record.ts";

const PersonAskedForHelp = owed("person-asked-for-help", "trigger", "a request with no module yet", "a person asks for help");
const AgentAskedForHelp = owed("agent-asked-for-help", "trigger", "a request with no module yet", "an agent asks for help");

// APQC PCF 8.0, element 20921, name: "Operate IT user support"
// APQC PCF 8.0, element 20921, definition: "Managing systematic user support functionality and capability through defined procedures. Determine, record, and monitor user requests. Execute issue/request resolution. Utilize escalation path when needed. Resolve issue/request."
// Ours, printed from the slots below, name: "Run the process for helping people with their IT"
// Ours, printed from the slots below, definition: "Run the process for helping people with their IT, so that helping people with their IT comes out the same way each time, whoever does the work. What starts it is stated by the service request record and the incident record. What it takes in is stated by the service record, the connection record, the permission record and the people record. The steps are stated by the IT support model decision. The rules it is held to are stated by the support policy record. What comes out is stated by the service request record and the incident record. Whether it goes right is seen from support demand, which activity 8.7.5.10 computes. Who answers for it is stated by the service record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the support policy, permission, connection, service and people records. The IT agent performs it. It writes the service request, incident, user account and system test records."
export const e8_7_8: Element = {
  id: "8.7.8", level: 3, parent: E8_7,
  pcf_id: 20921,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: ServiceRequest, words: "helping people with their IT" }, {
    start: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Service }, { record: Connection }, { record: Permission }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    rules: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    result: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    watched: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceRequest, type: "stored", place: "inside" },
    { record: Incident, type: "stored", place: "inside" },
    { record: UserAccount, type: "stored", place: "inside" },
    { record: SystemTest, type: "stored", place: "inside" },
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_1,"kind":"input"},{"to":E8_1_7,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_5_3,"kind":"input"},{"to":E6_5_1,"kind":"input"},{"to":E13_8_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
