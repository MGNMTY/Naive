import { E13_2_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { GoalTemplate, RequirementTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, WorkItem } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { StrategicInitiative } from "../../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 11117, name: "Identify project requirements and objectives"
// APQC PCF 8.0, element 11117, definition: "Recognizing and defining what the project is ultimately supposed to do. Specify the capabilities, features, or attributes of the project's deliverables, as well as any kind of formal documentation."
// Ours, printed from the slots below, name: "Write each requirement of what a project delivers"
// Ours, printed from the slots below, definition: "Write each requirement of what a project delivers, so that whoever makes what a project delivers, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record and the project record. Where it comes from is stated by the goal record and the strategic initiative record. What must meet it is stated by the project record. By when it must hold is stated by the project record. That it holds is shown by the requirement record. It is changed or dropped only by the decision rights record. Its other object is each goal for a project, so that everyone working on a project can tell what is meant to become true, and whether it has. What is true once it is met is stated by the project record. The figure that shows it is stated by the project record. The date it is meant for is stated by the project record. Who answers for it is stated by the project record. The larger goal it serves is stated by the goal record and the strategic initiative record. It is set, and changed, only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, goal, strategic initiative and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_1: Element = {
  id: "13.2.3.1.1", level: 5, parent: E13_2_3_1,
  pcf_id: 11117,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Requirement, words: "what a project delivers" }, {
    must_hold: proposed([{ record: Requirement }, { record: Project }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Project }, TEMPLATE_DRAFT),
    due: proposed({ record: Project }, TEMPLATE_DRAFT),
    check: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(GoalTemplate, { of: Project, words: "a project" }, {
      true_when: proposed({ record: Project }, TEMPLATE_DRAFT),
      measure: proposed({ record: Project }, TEMPLATE_DRAFT),
      due: proposed({ record: Project }, TEMPLATE_DRAFT),
      owner: proposed({ record: Project }, TEMPLATE_DRAFT),
      serves: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
