import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_3, E5_2_3_1, E5_2_3_3 } from "../../../handles.ts";
import { DeliveryTrainingRequest, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";

// APQC PCF 8.0, element 12131, name: "Manage training schedule"
// APQC PCF 8.0, element 12131, definition: "Providing training to the employee within a manageable timeframe to meet the needs of both the individual and the organization."
// Ours, printed from the slots below, name: "Keep the schedule for training people who deliver services"
// Ours, printed from the slots below, definition: "Keep the schedule for training people who deliver services, so that everyone and everything training people who deliver services needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a delivery training request that activity 5.2.3.1 raises. When each item starts and ends is stated by a delivery training request that activity 5.2.3.3 raises and the training plan record. Who and what each item needs is stated by the training plan record. What must come before what is stated by nothing, because no record says which training must come before which. What gives way when two collide is stated by nothing, because no record says what gives way when training and delivery fall in the same hours. An item is moved only by the decision rights record. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the delivery training and people records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a delivery training request."
export const e5_2_3_3: Element = {
  id: "5.2.3.3", level: 4, parent: E5_2_3,
  pcf_id: 12131,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: TrainingPlan, words: "training people who deliver services" }, {
    items: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
    times: proposed([{ request: DeliveryTrainingRequest, raised_by: E5_2_3_3 }, { record: TrainingPlan }], TEMPLATE_DRAFT),
    uses: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which training must come before which" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when training and delivery fall in the same hours" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet the needs of both the individual", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
