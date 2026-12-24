import { E7_1_1, E7_1_1_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HrSystemsRequest, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10432, name: "Develop strategy for HR systems/technologies/tools"
// APQC PCF 8.0, element 10432, definition: "Creating a strategy for the use of systems/technologies/tools in operating the HR function. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Create a strategy concerning the use and utility of HR support tools and technologies. Decide what specific tools to use and in what quantity. Determine the levels of technology required for the HR management."
// Ours, printed from the slots below, name: "Develop the strategy for the tools and systems HR uses"
// Ours, printed from the slots below, definition: "Develop the strategy for the tools and systems HR uses, so that the separate choices about the tools and systems HR uses pull the same way. The goal it serves is stated by the team plan record and the goal record. What stands in the way is stated by the constraints record. The approach chosen is stated by a HR systems request that activity 7.1.1.8 raises. What it chooses not to do is stated by nothing, because no record says which HR tools the business chose to go without. Why it should work is stated by the team plan record. Whether it works is seen from nothing, because no reading says whether the HR tools are worth having. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the team plan and constraints records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It raises a HR systems request."
export const e7_1_1_8: Element = {
  id: "7.1.1.8", level: 4, parent: E7_1_1,
  pcf_id: 10432,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Connection, words: "the tools and systems HR uses" }, {
    end: proposed([{ record: TeamPlan }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    approach: proposed({ request: HrSystemsRequest, raised_by: E7_1_1_8 }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says which HR tools the business chose to go without" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no reading says whether the HR tools are worth having" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrSystemsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
