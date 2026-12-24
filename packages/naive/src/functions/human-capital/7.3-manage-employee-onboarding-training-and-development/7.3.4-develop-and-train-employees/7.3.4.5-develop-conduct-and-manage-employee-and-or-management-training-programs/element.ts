import { E7_3_4, E7_3_4_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, LearningEvaluationComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 10493, name: "Develop, conduct, and manage employee and/or management training programs"
// APQC PCF 8.0, element 10493, definition: "Creating, implementing, and managing the programs for training employees. Create and design sessions on the basis of the needs and the availability of the skills. Conduct the sessions in person or virtually. Manage all aspects related to the training programs. Consider including literacy training, interpersonal skills training, technical training, problem-solving training, diversity or sensitivity training, etc."
// Ours, printed from the slots below, name: "Develop and run the program for teaching people what their work asks of them"
// Ours, printed from the slots below, definition: "Develop and run the program for teaching people what their work asks of them, so that the separate work on teaching people what their work asks of them adds up to one lasting benefit. The benefit it serves is stated by the training plan record. The work it holds together is stated by the training plan record. Who takes part is stated by the people record. The rules it runs by are stated by the training plan record. The money it may use is stated by the training plan record. Whether the benefit comes is seen from learning evaluation, which activity 7.3.4.7 computes. It is changed or ended only by the decision rights record. It starts when the training plan record is written. It reads the training plan and people records. The human capital agent performs it. It writes the training record record."
export const e7_3_4_5: Element = {
  id: "7.3.4.5", level: 4, parent: E7_3_4,
  pcf_id: 10493,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("develop and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: TrainingPlan, words: "teaching people what their work asks of them" }, {
    benefit: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    members: proposed({ record: People }, TEMPLATE_DRAFT),
    rules: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: LearningEvaluationComputation, from: E7_3_4_7 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRecord, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
