import { E8_7_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { ItAgent, OperationsPlanDecision } from "../../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 20883, name: "Maintain/optimize batch job schedule"
// APQC PCF 8.0, element 20883, definition: "Maintaining and scheduling batch jobs to run in the background at a certain date and time."
// Ours, printed from the slots below, name: "Keep up the schedule for each job that runs without a person"
// Ours, printed from the slots below, definition: "Keep up the schedule for each job that runs without a person, so that everyone and everything each job that runs without a person needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the process record. When each item starts and ends is stated by the operations plan decision. Who and what each item needs is stated by the configuration item record. What must come before what is stated by the configuration item record. What gives way when two collide is stated by the configuration item record. An item is moved only by the decision rights record. It starts when a service becomes active. It reads the process and configuration item records. The IT agent performs it. It records the operations plan decision."
export const e8_7_3_1_2: Element = {
  id: "8.7.3.1.2", level: 5, parent: E8_7_3_1,
  pcf_id: 20883,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Process, words: "each job that runs without a person" }, {
    items: proposed({ record: Process }, TEMPLATE_DRAFT),
    times: proposed({ decision: OperationsPlanDecision }, TEMPLATE_DRAFT),
    uses: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    order: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    clash: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: OperationsPlanDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
