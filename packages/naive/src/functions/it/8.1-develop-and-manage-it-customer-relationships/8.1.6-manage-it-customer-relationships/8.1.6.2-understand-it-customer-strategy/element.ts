import { E8_1_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, RequirementRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20643, name: "Understand IT customer strategy"
// APQC PCF 8.0, element 20643, definition: "Understanding the strategy for staff dependent on information technology. Create a plan to create services and solutions, conduct daily operations, and train new employees."
// Ours, printed from the slots below, name: "Understand each goal for a group that uses IT"
// Ours, printed from the slots below, definition: "Understand each goal for a group that uses IT, so that everyone working on a group that uses IT can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a function's goals change or the review of the relationship between IT and its customers falls due. It reads the goal and strategic initiative records. It is held to the decision rights record. The IT agent performs it. It writes the requirement and request records. It raises a requirement request."
export const e8_1_6_2: Element = {
  id: "8.1.6.2", level: 4, parent: E8_1_6,
  pcf_id: 20643,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "a group that uses IT" }, {
    true_when: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RequirementRequest, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
