import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1_5, E5_2_3, E5_2_3_1, E5_2_3_2, E5_2_3_3, E5_2_3_6 } from "../../../handles.ts";
import { DeliveryReadinessComputation, DeliveryTrainingRequest, ServiceDeliveryAgent, SkillGapComputation, TrainingMaterialsRequest } from "../../../../shared/owed.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 12132, name: "Deliver operations training"
// APQC PCF 8.0, element 12132, definition: "Educating service delivery personnel on all aspects of the operations process of the organization."
// Ours, printed from the slots below, name: "Give the training in the day-to-day running of a service"
// Ours, printed from the slots below, definition: "Give the training in the day-to-day running of a service, so that people can do what the day-to-day running of a service asks of them, and not only recall it. What people cannot do yet is stated by skill gap, which activity 5.2.1.5 computes. Who is trained is stated by a delivery training request that activity 5.2.3.1 raises. What they learn is stated by the service offer record and a training materials request that activity 5.2.3.2 raises. When it happens, and who gives it, is stated by a delivery training request that activity 5.2.3.3 raises. That they can do it now is shown by the training record and delivery readiness, which activity 5.2.3.6 computes. It starts when the training materials request is raised. It reads the delivery training and training materials records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a delivery training request."
export const e5_2_3_4: Element = {
  id: "5.2.3.4", level: 4, parent: E5_2_3,
  pcf_id: 12132,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ServiceOffer, words: "the day-to-day running of a service" }, {
    gap: proposed({ computed: SkillGapComputation, from: E5_2_1_5 }, TEMPLATE_DRAFT),
    who: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
    content: proposed([{ record: ServiceOffer }, { request: TrainingMaterialsRequest, raised_by: E5_2_3_2 }], TEMPLATE_DRAFT),
    when: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_3 }, TEMPLATE_DRAFT),
    worked: proposed([{ record: TrainingRecord }, { computed: DeliveryReadinessComputation, from: E5_2_3_6 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DeliveryTrainingRequest, place: "inside" },
    { record: TrainingMaterialsRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
