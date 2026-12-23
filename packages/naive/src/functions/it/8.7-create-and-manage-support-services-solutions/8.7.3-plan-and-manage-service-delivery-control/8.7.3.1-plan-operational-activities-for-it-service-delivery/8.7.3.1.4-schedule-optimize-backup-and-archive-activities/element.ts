import { E8_7_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent, OperationsPlanDecision } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Service } from "../../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20885, name: "Schedule/optimize backup and archive activities"
// APQC PCF 8.0, element 20885, definition: "Schedule or optimize backup and archive activities for IT services and solutions. Use a backup system or application and archive operations data for future retrieval."
// Ours, printed from the slots below, name: "Set the schedule for backing up and archiving the business's data"
// Ours, printed from the slots below, definition: "Set the schedule for backing up and archiving the business's data, so that everyone and everything backing up and archiving the business's data needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the configuration item record. When each item starts and ends is stated by the operations plan decision. Who and what each item needs is stated by the configuration item record. What must come before what is stated by the operations plan decision. What gives way when two collide is stated by nothing, because no record says which backup waits when two want the same hours. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the service and configuration item records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_4: Element = {
  id: "8.7.3.1.4", level: 5, parent: E8_7_3_1,
  pcf_id: 20885,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ConfigurationItem, words: "backing up and archiving the business's data" }, {
    items: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    times: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    order: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which backup waits when two want the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
