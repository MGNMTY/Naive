import { E7_1_2_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../../shared/owed.ts";
import { AgentCapability } from "../../../../../../records/types/agent-capability.record.ts";
import { Constraints } from "../../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { OrgUnit } from "../../../../../../records/types/org-unit.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 21641, name: "Advise business in implementing strategic workforce planning"
// APQC PCF 8.0, element 21641, definition: "Providing guidance and expertise to business leaders on applying the strategic workforce planning framework to inform workforce decisions, plans, and initiatives."
// Ours, printed from the slots below, name: "Advise on the decision about how each unit staffs its work"
// Ours, printed from the slots below, definition: "Advise on the decision about how each unit staffs its work, so that the choice about how each unit staffs its work is made once, by the one who may make it, for reasons that can be read later. The question is stated by the team plan record. What could be chosen is stated by the agent capability record and the team plan record. The options are judged by the goal record and the constraints record. What is known about each option is stated by the org unit record and the agent capability record. Who may decide is stated by the decision rights record. What follows from it is stated by the team plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the team plan and goal records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_1_3: Element = {
  id: "7.1.2.1.3", level: 5, parent: E7_1_2_1,
  pcf_id: 21641,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("advise on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: OrgUnit, words: "how each unit staffs its work" }, {
    question: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    options: proposed([{ record: AgentCapability }, { record: TeamPlan }], TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Constraints }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: OrgUnit }, { record: AgentCapability }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to inform workforce decisions , plans , and initiatives", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
