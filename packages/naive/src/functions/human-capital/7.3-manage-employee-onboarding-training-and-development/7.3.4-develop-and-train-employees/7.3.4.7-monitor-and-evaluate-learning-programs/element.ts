import { E7_3_4, E7_3_4_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, LearningEvaluation, LearningEvaluationComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 21436, name: "Monitor and evaluate learning programs"
// APQC PCF 8.0, element 21436, definition: "Oversight of the organization's learning programs. This process also includes the effectiveness of these programs."
// Ours, printed from the slots below, name: "Make the assessment of each learning program"
// Ours, printed from the slots below, definition: "Make the assessment of each learning program, so that whether each learning program is good enough is known from evidence, and something is done about it. What is looked at is stated by the training plan record. It is held against the training plan record. The evidence is stated by the training record. What was found is stated by learning evaluation, which activity 7.3.4.7 computes. Who judges is stated by the decision rights record. What is done about it is stated by the training plan record. It starts when the training plan record is written or the training record record is written. It reads the training plan and training record records. The human capital agent performs it. It computes learning evaluation."
export const e7_3_4_7: Element = {
  id: "7.3.4.7", level: 4, parent: E7_3_4,
  pcf_id: 21436,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingPlan, words: "each learning program" }, {
    of: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ computed: LearningEvaluationComputation, from: E7_3_4_7 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LearningEvaluation, type: "computed", place: "inside", by: LearningEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TrainingRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
