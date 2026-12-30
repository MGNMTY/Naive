import { E8_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItBusinessCaseDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20628, name: "Prioritize IT outcomes"
// APQC PCF 8.0, element 20628, definition: "Prioritizing IT outcomes based on need, effectiveness, and efficiency."
// Ours, printed from the slots below, name: "Rank each goal for a change to IT"
// Ours, printed from the slots below, definition: "Rank each goal for a change to IT, so that everyone working on a change to IT can tell what is meant to become true, and whether it has. What is true once it is met is stated by the IT business case decision. The figure that shows it is stated by the IT business case decision. The date it is meant for is stated by the IT business case decision. Who answers for it is stated by the IT business case decision. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a requirement is raised or an opportunity is raised. It reads the IT business case and goal records. It is held to the decision rights record. The IT agent performs it. It writes the ranking record. It records the IT business case decision."
export const e8_1_4_6: Element = {
  id: "8.1.4.6", level: 4, parent: E8_1_4,
  pcf_id: 20628,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("rank", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "a change to IT" }, {
    true_when: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    measure: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    due: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ItBusinessCaseDecision }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItBusinessCaseDecision, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItBusinessCaseDecision, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
