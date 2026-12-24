import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_3, E5_2_3_7 } from "../../../handles.ts";
import { ServiceDeliveryAgent, TrainingEffectiveness, TrainingEffectivenessComputation } from "../../../../shared/owed.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 12135, name: "Evaluate training effectiveness"
// APQC PCF 8.0, element 12135, definition: "Eliciting feedback from various sources to evaluate the training provided. This can be achieved through testing and the practical application of skills. Additionally, manager or student feedback can be garnered to evaluate training effectiveness."
// Ours, printed from the slots below, name: "Make the assessment of the training given to people who deliver services"
// Ours, printed from the slots below, definition: "Make the assessment of the training given to people who deliver services, so that whether the training given to people who deliver services is good enough is known from evidence, and something is done about it. What is looked at is stated by the training record. It is held against the training plan record. The evidence is stated by the training record. What was found is stated by training effectiveness, which activity 5.2.3.7 computes. Who judges is stated by nothing, because code works the figure out and no record names a person who judges it. What is done about it is stated by nothing, because the design names nothing that follows when training does not work. It starts when the procedure of a service offer changes, a new person joins delivery, a new agent joins delivery or the skill gap names a missing skill. It reads the training record record. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes training effectiveness."
export const e5_2_3_7: Element = {
  id: "5.2.3.7", level: 4, parent: E5_2_3,
  pcf_id: 12135,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingRecord, words: "the training given to people who deliver services" }, {
    of: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    against: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ computed: TrainingEffectivenessComputation, from: E5_2_3_7 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figure out and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ none: "the design names nothing that follows when training does not work" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingEffectiveness, type: "computed", place: "inside", by: TrainingEffectivenessComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TrainingRecord, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to evaluate training effectiveness", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
