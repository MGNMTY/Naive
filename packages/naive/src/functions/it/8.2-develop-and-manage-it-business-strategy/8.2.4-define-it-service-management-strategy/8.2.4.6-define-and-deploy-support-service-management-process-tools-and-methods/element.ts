import { E8_2_4, E8_2_4_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ItPerformanceComputation, ServiceManagementStrategyDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";

// APQC PCF 8.0, element 20680, name: "Define and deploy support service management process tools and methods"
// APQC PCF 8.0, element 20680, definition: "Establishing services for providing support to users of IT services and solutions. Define the plethora of services along with tools and methods by which the organization assists users of computers, software products, or other electronic/mechanical products."
// Ours, printed from the slots below, name: "Choose the system for help with IT"
// Ours, printed from the slots below, definition: "Choose the system for help with IT, so that those who rely on help with IT can count on it to work, and know what happens when it does not. What it does for its users is stated by the service record and the service management strategy decision. What it is made of is stated by the service management strategy decision. What it is connected to is stated by the connection record. Who uses it is stated by the service record. How well it is working is seen from it performance, which activity 8.2.4.7 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the service record. It starts when the service record is written. It reads the support policy, service and incident records. It is held to the decision rights record. The founder performs it. It writes the request and change request records. It records the service management strategy decision."
export const e8_2_4_6: Element = {
  id: "8.2.4.6", level: 4, parent: E8_2_4,
  pcf_id: 20680,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: ServiceManagementStrategyDecision, words: "help with IT" }, {
    does: proposed([{ record: Service }, { decision: ServiceManagementStrategyDecision }], TEMPLATE_DRAFT),
    parts: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Service }, TEMPLATE_DRAFT),
    state: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Service, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
