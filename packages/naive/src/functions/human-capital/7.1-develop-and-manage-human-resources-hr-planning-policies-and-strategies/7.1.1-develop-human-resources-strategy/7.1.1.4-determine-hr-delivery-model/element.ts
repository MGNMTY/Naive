import { E7_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { AgentCapability } from "../../../../../records/types/agent-capability.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 21431, name: "Determine HR delivery model"
// APQC PCF 8.0, element 21431, definition: "Determining how an organization's human resources department offers services to and interacts with employees."
// Ours, printed from the slots below, name: "Make the decision about who serves employees on each HR matter, an agent or a person"
// Ours, printed from the slots below, definition: "Make the decision about who serves employees on each HR matter, an agent or a person, so that the choice about who serves employees on each HR matter, an agent or a person is made once, by the one who may make it, for reasons that can be read later. The question is stated by the team plan record. What could be chosen is stated by the agent capability record. The options are judged by the constraints record and the team plan record. What is known about each option is stated by the agent capability record. Who may decide is stated by the decision rights record. What follows from it is stated by the team plan record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the team plan and constraints records. It is held to the decision rights, delegation and venture phase records. The human capital agent performs it. It writes the team plan record."
export const e7_1_1_4: Element = {
  id: "7.1.1.4", level: 4, parent: E7_1_1,
  pcf_id: 21431,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: TeamPlan, words: "who serves employees on each HR matter, an agent or a person" }, {
    question: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    options: proposed({ record: AgentCapability }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed({ record: AgentCapability }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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
