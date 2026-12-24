import { E13_10_2, E13_10_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, SustainabilityTrainingRequest } from "../../../../shared/owed.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 21599, name: "Provide sustainability training"
// APQC PCF 8.0, element 21599, definition: "Providing sustainability training and awareness. Plan, prepare, and oversee delivery of sustainability education and enablement activities."
// Ours, printed from the slots below, name: "Arrange the training in working sustainably"
// Ours, printed from the slots below, definition: "Arrange the training in working sustainably, so that people can do what working sustainably asks of them, and not only recall it. What people cannot do yet is stated by nothing, because no record says who lacks which skill in this yet. Who is trained is stated by the training plan record. What they learn is stated by a sustainability training request that activity 13.10.2.1 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when a period ends or a stakeholder asks about sustainability. It is held to the publication policy record. The capabilities agent performs it. It raises a sustainability training request."
export const e13_10_2_1: Element = {
  id: "13.10.2.1", level: 4, parent: E13_10_2,
  pcf_id: 21599,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingPlan, words: "working sustainably" }, {
    gap: proposed({ none: "no record says who lacks which skill in this yet" }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed({ request: SustainabilityTrainingRequest, raised_by: E13_10_2_1 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: hole("the process lists readings, relationships and money, and none of them says who needs training or in what"),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
