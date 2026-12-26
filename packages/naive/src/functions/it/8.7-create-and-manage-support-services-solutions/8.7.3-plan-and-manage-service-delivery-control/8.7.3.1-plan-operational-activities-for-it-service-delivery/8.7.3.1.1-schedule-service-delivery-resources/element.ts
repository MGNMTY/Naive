import { E8_7_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent, OperationsPlanDecision } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ServiceLevel } from "../../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../../records/types/service.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20882, name: "Schedule service delivery resources"
// APQC PCF 8.0, element 20882, definition: "Scheduling resources to provide service delivery to IT users. Ensure design, development, deployment, and operations are aligned with the business objectives."
// Ours, printed from the slots below, name: "Set the schedule for the delivery of each IT service"
// Ours, printed from the slots below, definition: "Set the schedule for the delivery of each IT service, so that everyone and everything the delivery of each IT service needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the service record. When each item starts and ends is stated by the service record and the operations plan decision. Who and what each item needs is stated by the configuration item record and the team plan record. What must come before what is stated by the operations plan decision. What gives way when two collide is stated by the configuration item record. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the service and it service level records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_1: Element = {
  id: "8.7.3.1.1", level: 5, parent: E8_7_3_1,
  pcf_id: 20882,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Service, words: "the delivery of each IT service" }, {
    items: proposed({ record: Service }, TEMPLATE_DRAFT),
    times: proposed([{ record: Service }, { decision: OperationsPlanDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: ConfigurationItem }, { record: TeamPlan }], TEMPLATE_DRAFT),
    order: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    clash: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
