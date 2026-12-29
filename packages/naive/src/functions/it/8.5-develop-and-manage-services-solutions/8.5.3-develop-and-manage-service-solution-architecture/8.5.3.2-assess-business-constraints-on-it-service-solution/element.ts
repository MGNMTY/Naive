import { E8_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SolutionArchitectureDecision } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20801, name: "Assess business constraints on IT service/solution"
// APQC PCF 8.0, element 20801, definition: "Evaluate business limitations that may hinder IT service/solution performance."
// Ours, printed from the slots below, name: "Carry out the assessment of the room that money and business limits leave for new software"
// Ours, printed from the slots below, definition: "Carry out the assessment of the room that money and business limits leave for new software, so that whether the room that money and business limits leave for new software is good enough is known from evidence, and something is done about it. What is looked at is stated by the constraints record and the budget record. It is held against the requirement record. The evidence is stated by the budget record. What was found is stated by the solution architecture decision. Who judges is stated by the activity assignments record. What is done about it is stated by the solution architecture decision. It starts when a solution is designed or a solution is changed. It reads the constraints, budget and goal records. It is held to the decision rights record. The IT agent performs it. It writes the requirement and request records. It records the solution architecture decision."
export const e8_5_3_2: Element = {
  id: "8.5.3.2", level: 4, parent: E8_5_3,
  pcf_id: 20801,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Constraints, words: "the room that money and business limits leave for new software" }, {
    of: proposed([{ record: Constraints }, { record: Budget }], TEMPLATE_DRAFT),
    against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Budget }, TEMPLATE_DRAFT),
    found: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionArchitectureDecision, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
