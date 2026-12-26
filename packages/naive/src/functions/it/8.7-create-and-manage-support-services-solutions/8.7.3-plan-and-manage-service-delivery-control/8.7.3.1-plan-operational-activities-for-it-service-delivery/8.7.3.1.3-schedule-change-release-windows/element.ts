import { E8_7_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent, OperationsPlanDecision } from "../../../../../shared/owed.ts";
import { ChangeRequest } from "../../../../../../records/types/change-request.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ServiceLevel } from "../../../../../../records/types/service-level.record.ts";
import { Service } from "../../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20884, name: "Schedule change/release windows"
// APQC PCF 8.0, element 20884, definition: "Determine the timely change or release of IT services or support. Assign periodic release/change to IT systems or services."
// Ours, printed from the slots below, name: "Set the schedule for changing each IT service outside its busy hours"
// Ours, printed from the slots below, definition: "Set the schedule for changing each IT service outside its busy hours, so that everyone and everything changing each IT service outside its busy hours needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the change request record. When each item starts and ends is stated by the operations plan decision. Who and what each item needs is stated by the service record. What must come before what is stated by the operations plan decision. What gives way when two collide is stated by the it service level record. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the service and it service level records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_3: Element = {
  id: "8.7.3.1.3", level: 5, parent: E8_7_3_1,
  pcf_id: 20884,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ChangeRequest, words: "changing each IT service outside its busy hours" }, {
    items: proposed({ record: ChangeRequest }, TEMPLATE_DRAFT),
    times: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    uses: proposed({ record: Service }, TEMPLATE_DRAFT),
    order: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    clash: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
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
