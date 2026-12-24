import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_3, E5_2_3_1, E5_2_3_6 } from "../../../handles.ts";
import { DeliveryReadiness, DeliveryReadinessComputation, DeliveryTrainingRequest, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 20057, name: "Perform skill and capability testing"
// APQC PCF 8.0, element 20057, definition: "Verifying that training provided to the person was successful through the administration testing and the application of skills for practical use."
// Ours, printed from the slots below, name: "Make the assessment of each person's ability to deliver a service"
// Ours, printed from the slots below, definition: "Make the assessment of each person's ability to deliver a service, so that whether each person's ability to deliver a service is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record. It is held against the service offer record. The evidence is stated by the training record. What was found is stated by delivery readiness, which activity 5.2.3.6 computes. Who judges is stated by nothing, because a training record holds the score and not who judged it. What is done about it is stated by a delivery training request that activity 5.2.3.1 raises. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the service offer, people and training record records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes delivery readiness."
export const e5_2_3_6: Element = {
  id: "5.2.3.6", level: 4, parent: E5_2_3,
  pcf_id: 20057,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: People, words: "each person's ability to deliver a service" }, {
    of: proposed({ record: People }, TEMPLATE_DRAFT),
    against: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ computed: DeliveryReadinessComputation, from: E5_2_3_6 }, TEMPLATE_DRAFT),
    by: proposed({ none: "a training record holds the score and not who judged it" }, TEMPLATE_DRAFT),
    next: proposed({ request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveryReadiness, type: "computed", place: "inside", by: DeliveryReadinessComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceOffer, place: "inside" },
    { record: People, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
