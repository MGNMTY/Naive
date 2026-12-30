import { E13_9_3, E13_9_3_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsPolicyDecision, EhsTrainingRequest } from "../../../../shared/owed.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 11182, name: "Train and educate functional employees"
// APQC PCF 8.0, element 11182, definition: "Conducting programs such as on-the-job training sessions, group training workshops, and online training."
// Ours, printed from the slots below, name: "Arrange the training in working safely and without pollution"
// Ours, printed from the slots below, definition: "Arrange the training in working safely and without pollution, so that people can do what working safely and without pollution asks of them, and not only recall it. What people cannot do yet is stated by the training plan record and the ehs event record. Who is trained is stated by the training plan record. What they learn is stated by an EHS training request that activity 13.9.3.5 raises. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by the training record. It starts when the EHS reporting period ends or an EHS event crosses a line. It reads the ehs event and obligation records. It is held to the EHS policy record. The capabilities agent performs it. It raises an EHS training request."
export const e13_9_3_5: Element = {
  id: "13.9.3.5", level: 4, parent: E13_9_3,
  pcf_id: 11182,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: TrainingPlan, words: "working safely and without pollution" }, {
    gap: proposed([{ record: TrainingPlan }, { record: EhsEvent }], TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    content: proposed({ request: EhsTrainingRequest, raised_by: E13_9_3_5 }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsTrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: EhsEvent, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: EhsPolicyDecision, source: E13_9_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
