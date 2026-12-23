import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1_5, E5_2_3, E5_2_3_1 } from "../../../handles.ts";
import { DeliveryTrainingRequest, ServiceDeliveryAgent, SkillGap, SkillGapComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 12128, name: "Develop service delivery training plan"
// APQC PCF 8.0, element 12128, definition: "Creating a detailed summary of all the actions relevant to teaching a person a particular skill or type of behavior. Determine who will deliver the training. Determine when and where the apprentice or trainee needs to go to receive the structured component of the training."
// Ours, printed from the slots below, name: "Develop the plan for training people to deliver each service"
// Ours, printed from the slots below, definition: "Develop the plan for training people to deliver each service, so that those who work on training people to deliver each service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the training plan record and skill gap, which activity 5.2.1.5 computes. The work that gets there is stated by a delivery training request that activity 5.2.3.1 raises and the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because a training plan does not list what it takes for granted. Whether it is on course is seen from the training record. It is approved only by the decision rights record. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer, skill gap and people records. It is held to the decision rights record. The service delivery agent performs it. It raises a delivery training request."
export const e5_2_3_1: Element = {
  id: "5.2.3.1", level: 4, parent: E5_2_3,
  pcf_id: 12128,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "training people to deliver each service" }, {
    result: proposed([{ record: TrainingPlan }, { computed: SkillGapComputation, from: E5_2_1_5 }], TEMPLATE_DRAFT),
    work: proposed([{ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, { record: TrainingPlan }], TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a training plan does not list what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: SkillGap, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
