import { E7_3_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../../../records/types/training-plan.record.ts";
import { PerformanceReview } from "../../../../../../records/types/performance-review.record.ts";
import { SuccessionPlan } from "../../../../../../records/types/succession-plan.record.ts";

// APQC PCF 8.0, element 21703, name: "Select potential successors"
// APQC PCF 8.0, element 21703, definition: "Identifying and selecting employees with the potential to assume critical roles based on defined criteria and future capability requirements."
// Ours, printed from the slots below, name: "Make the decision about who could take over a key role"
// Ours, printed from the slots below, definition: "Make the decision about who could take over a key role, so that the choice about who could take over a key role is made once, by the one who may make it, for reasons that can be read later. The question is stated by the training plan record. What could be chosen is stated by the people record. The options are judged by the team plan record. What is known about each option is stated by the performance review record. Who may decide is stated by the decision rights record. What follows from it is stated by the training plan record. It starts when a review names a development need or the team plan names a successor. It reads the team plan and people records. It is held to the decision rights record. The human capital agent performs it. It writes the succession plan record."
export const e7_3_3_4_2: Element = {
  id: "7.3.3.4.2", level: 5, parent: E7_3_3_4,
  pcf_id: 21703,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: People, words: "who could take over a key role" }, {
    question: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    options: proposed({ record: People }, TEMPLATE_DRAFT),
    criteria: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: PerformanceReview }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: SuccessionPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
