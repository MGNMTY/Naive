import { E8_3_7, E8_3_7_5, E8_3_7_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ContinuityPlanRequest, ItAgent, LearningEvaluationComputation, TrainingRequest } from "../../../../shared/owed.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { Exercise } from "../../../../../records/types/exercise.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20754, name: "Provide IT resilience training"
// APQC PCF 8.0, element 20754, definition: "Conduct and manage employee training programs on IT resilience so that prospective risks can be avoided."
// Ours, printed from the slots below, name: "Give the training in keeping work going when IT fails"
// Ours, printed from the slots below, definition: "Give the training in keeping work going when IT fails, so that people can do what keeping work going when IT fails asks of them, and not only recall it. What people cannot do yet is stated by a continuity plan request that activity 8.3.7.6 raises. Who is trained is stated by a training request that activity 8.3.7.5 raises. What they learn is stated by the continuity plan record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by learning evaluation, which activity 7.3.4.7 computes. It starts when a release is deployed or a continuity exercise falls due. It reads the continuity plan, people, skill and exercise records. The IT agent performs it. It writes the training plan, training record and request records. It raises a training request."
export const e8_3_7_5: Element = {
  id: "8.3.7.5", level: 4, parent: E8_3_7,
  pcf_id: 20754,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("give", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: ContinuityPlan, words: "keeping work going when IT fails" }, {
    gap: proposed({ request: ContinuityPlanRequest, raised_by: E8_3_7_6 }, TEMPLATE_DRAFT),
    who: proposed({ request: TrainingRequest, raised_by: E8_3_7_5 }, TEMPLATE_DRAFT),
    content: proposed({ record: ContinuityPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ computed: LearningEvaluationComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: Exercise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
