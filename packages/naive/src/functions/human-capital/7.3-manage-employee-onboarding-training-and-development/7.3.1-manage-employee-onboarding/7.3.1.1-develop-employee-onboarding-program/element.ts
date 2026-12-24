import { E7_3_1, E7_3_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent, OnboardingProgressComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { TrainingPlan } from "../../../../../records/types/training-plan.record.ts";

// APQC PCF 8.0, element 10474, name: "Develop employee onboarding program"
// APQC PCF 8.0, element 10474, definition: "Creating and maintaining a mechanism through which new employees acquire the necessary knowledge, skills, and behaviors to become effective organizational members and insiders. Conduct formal meetings, lectures, videos, printed materials, and/or computer-based orientations to introduce newcomers to their new jobs and the organization."
// Ours, printed from the slots below, name: "Write the plan for a new person's first weeks"
// Ours, printed from the slots below, definition: "Write the plan for a new person's first weeks, so that those who work on a new person's first weeks reach one result by a date, and each knows their part. The result it is meant to reach is stated by the role record. The work that gets there is stated by the training plan record. Who does each part is stated by the training plan record. By when each part is done is stated by the training plan record. The money and hours it may use are stated by the training plan record. What it takes for granted is stated by nothing, because no record says what the plan for the first weeks takes for granted. Whether it is on course is seen from onboarding progress, which activity 7.3.1.3 computes. It is approved only by the decision rights record. It starts when a hire is signed. It reads the role, policy and process records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the training plan record."
export const e7_3_1_1: Element = {
  id: "7.3.1.1", level: 4, parent: E7_3_1,
  pcf_id: 10474,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TrainingPlan, words: "a new person's first weeks" }, {
    result: proposed({ record: Role }, TEMPLATE_DRAFT),
    work: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the plan for the first weeks takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: OnboardingProgressComputation, from: E7_3_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Role, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to introduce newcomers to their new jobs and the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
