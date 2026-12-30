import { E7_3_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../../../records/types/training-record.record.ts";
import { SuccessionPlan } from "../../../../../../records/types/succession-plan.record.ts";

// APQC PCF 8.0, element 21705, name: "Review and update succession plans"
// APQC PCF 8.0, element 21705, definition: "Reviewing succession plans on a regular basis and updating them to reflect changes in roles, talent, organizational priorities, and performance outcomes."
// Ours, printed from the slots below, name: "Make the assessment of each plan for who takes over a key role"
// Ours, printed from the slots below, definition: "Make the assessment of each plan for who takes over a key role, so that whether each plan for who takes over a key role is good enough is known from evidence, and something is done about it. What is looked at is stated by the training plan record. It is held against the team plan record and the people record. The evidence is stated by the training record. What was found is stated by the training plan record. Who judges is stated by the decision rights record. What is done about it is stated by the training plan record. It starts when the training plan record is written. It reads the training plan, team plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the succession plan record."
export const e7_3_3_4_4: Element = {
  id: "7.3.3.4.4", level: 5, parent: E7_3_3_4,
  pcf_id: 21705,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TrainingPlan, words: "each plan for who takes over a key role" }, {
    of: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    against: proposed([{ record: TeamPlan }, { record: People }], TEMPLATE_DRAFT),
    evidence: proposed({ record: TrainingRecord }, TEMPLATE_DRAFT),
    found: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: SuccessionPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to reflect changes in roles , talent , organizational priorities , and performance outcomes", DEFINITION_CUE, 0.82),
  arrows: derived(readersOfWhatItWrites),
};
