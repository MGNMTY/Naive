import { E8_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItValueCriteriaDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";

// APQC PCF 8.0, element 20663, name: "Evaluate proposed IT investment projects"
// APQC PCF 8.0, element 20663, definition: "Evaluating IT investment projects to achieve overall business objectives in regard to implementation, efficiency, and profitability."
// Ours, printed from the slots below, name: "Make the assessment of each proposed IT project"
// Ours, printed from the slots below, definition: "Make the assessment of each proposed IT project, so that whether each proposed IT project is good enough is known from evidence, and something is done about it. What is looked at is stated by the project record. It is held against the IT value criteria decision. The evidence is stated by the project record and the budget record. What was found is stated by the project record. Who judges is stated by the decision rights record. What is done about it is stated by the project record. It starts when the IT value criteria decision is taken. It reads the project, IT value criteria and budget records. It is held to the decision rights record. The IT agent performs it. It writes the project and ranking records."
export const e8_2_2_3: Element = {
  id: "8.2.2.3", level: 4, parent: E8_2_2,
  pcf_id: 20663,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Project, words: "each proposed IT project" }, {
    of: proposed({ record: Project }, TEMPLATE_DRAFT),
    against: proposed({ decision: ItValueCriteriaDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    found: proposed({ record: Project }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: ItValueCriteriaDecision, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve overall business objectives in regard to implementation", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
