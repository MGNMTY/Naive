import { E13_2_3_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ProjectActivationDecision } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 11120, name: "Create business case"
// APQC PCF 8.0, element 11120, definition: "Creating a document that includes the current situation, proposed solution, financial analysis, conclusion, etc. Convince the decision maker and investors to approve the project. Obtain funding."
// Ours, printed from the slots below, name: "Prepare the decision about whether a project is worth its cost"
// Ours, printed from the slots below, definition: "Prepare the decision about whether a project is worth its cost, so that the choice about whether a project is worth its cost is made once, by the one who may make it, for reasons that can be read later. The question is stated by the project record. What could be chosen is stated by nothing, because no record holds the other ways to reach the same result. The options are judged by the goal record and the strategic initiative record. What is known about each option is stated by the project record and the budget record. Who may decide is stated by the decision rights record. What follows from it is stated by the project activation decision. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, goal, strategic initiative and budget records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project record."
export const e13_2_3_1_4: Element = {
  id: "13.2.3.1.4", level: 5, parent: E13_2_3_1,
  pcf_id: 11120,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Project, words: "whether a project is worth its cost" }, {
    question: proposed({ record: Project }, TEMPLATE_DRAFT),
    options: proposed({ none: "no record holds the other ways to reach the same result" }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ decision: ProjectActivationDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
