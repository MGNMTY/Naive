import { E8_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 20667, name: "Align IT portfolio to business objectives"
// APQC PCF 8.0, element 20667, definition: "Aligning IT investments, projects, and activities to achieve overall business objectives."
// Ours, printed from the slots below, name: "Name each goal for an IT project"
// Ours, printed from the slots below, definition: "Name each goal for an IT project, so that everyone working on an IT project can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record and the project record. The figure that shows it is stated by the project record. The date it is meant for is stated by the project record. Who answers for it is stated by the project record. The larger goal it serves is stated by the goal record and the strategic initiative record. It is set, and changed, only by the decision rights record. It starts when a business case is decided, a technology concept is promoted or the budget changes. It reads the project, goal and strategic initiative records. It is held to the decision rights record. The IT agent performs it. It writes the project record."
export const e8_2_2_6: Element = {
  id: "8.2.2.6", level: 4, parent: E8_2_2,
  pcf_id: 20667,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.4), content: proposed("name", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Project, words: "an IT project" }, {
    true_when: proposed([{ record: Goal }, { record: Project }], TEMPLATE_DRAFT),
    measure: proposed({ record: Project }, TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    owner: proposed({ record: Project }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
