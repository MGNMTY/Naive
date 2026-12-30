import { E8_7_2, E8_7_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { SystemTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSupportModelDecision, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20879, name: "Provide service support tools and technology"
// APQC PCF 8.0, element 20879, definition: "Providing the tools and techniques to support users of IT services and solutions, and choosing the most appropriate tools and techniques. Evaluate the pros and cons of all the methodologies and tools available. Choose the most efficient and effective methodology."
// Ours, printed from the slots below, name: "Choose and provide the system for taking and answering requests for IT help"
// Ours, printed from the slots below, definition: "Choose and provide the system for taking and answering requests for IT help, so that those who rely on taking and answering requests for IT help can count on it to work, and know what happens when it does not. What it does for its users is stated by the IT support model decision. What it is made of is stated by the support policy record and the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the team plan record. How well it is working is seen from operations health, which activity 8.7.6.1 computes. What happens when it fails is stated by the connection record. Who answers for it is stated by the configuration item record. It starts when the first service request is made or support load crosses a line. It reads the support case, spend register, service request, connection and team plan records. The IT agent performs it. It writes the decision record, request and ranking records. It records the IT support model decision."
export const e8_7_2_6: Element = {
  id: "8.7.2.6", level: 4, parent: E8_7_2,
  pcf_id: 20879,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("choose and provide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Connection, words: "taking and answering requests for IT help" }, {
    does: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    parts: proposed([{ record: SupportPolicy }, { record: Connection }], TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    state: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Connection, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
