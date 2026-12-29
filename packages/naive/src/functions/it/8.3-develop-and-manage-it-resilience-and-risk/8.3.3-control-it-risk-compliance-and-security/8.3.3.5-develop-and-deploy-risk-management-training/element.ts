import { E8_3_3, E8_3_3_5, E8_3_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TrainingTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItThreatAssessment, ItThreatAssessmentComputation, LearningEvaluationComputation, TrainingRequest } from "../../../../shared/owed.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20725, name: "Develop and deploy risk management training"
// APQC PCF 8.0, element 20725, definition: "Develop and implement training in regard to managing IT risks, understanding criticality, impact, and opportunities associated with business objectives."
// Ours, printed from the slots below, name: "Set up the training in spotting and handling IT risk"
// Ours, printed from the slots below, definition: "Set up the training in spotting and handling IT risk, so that people can do what spotting and handling IT risk asks of them, and not only recall it. What people cannot do yet is stated by it threat assessment, which activity 8.3.3.8 computes. Who is trained is stated by a training request that activity 8.3.3.5 raises. What they learn is stated by the risk record and the policy record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by learning evaluation, which activity 7.3.4.7 computes. It starts when the policy record is written or the it threat assessment record is written. It reads the risk, policy, it threat assessment, people and skill records. It is held to the decision rights record. The IT agent performs it. It writes the training plan and request records. It raises a training request."
export const e8_3_3_5: Element = {
  id: "8.3.3.5", level: 4, parent: E8_3_3,
  pcf_id: 20725,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Risk, words: "spotting and handling IT risk" }, {
    gap: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    who: proposed({ request: TrainingRequest, raised_by: E8_3_3_5 }, TEMPLATE_DRAFT),
    content: proposed([{ record: Risk }, { record: Policy }], TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ computed: LearningEvaluationComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
