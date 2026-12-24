import { E7_1_2, E7_1_3_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HrObjectiveRealizationComputation, HumanCapitalAgent } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10433, name: "Develop workforce strategy models"
// APQC PCF 8.0, element 10433, definition: "Creating and implementing models for effectively strategizing the work force of the organization. Develop a model that specifies the organization's overall approach for maximizing the performance of its work force by defining the goals, objectives, and expectations of the work force. Manage all aspects of performance required for the work force to function, including recruitment, selection, retention, and professional development."
// Ours, printed from the slots below, name: "Develop the design of a workforce of agents, contractors and employees"
// Ours, printed from the slots below, definition: "Develop the design of a workforce of agents, contractors and employees, so that whoever makes a workforce of agents, contractors and employees knows what to make, and it does what it is for once made. What it must do is stated by the goal record. Its parts, and how they fit, are stated by the team plan record. How it behaves in use is stated by nothing, because no record says how a workforce of each shape works in practice. What it must stay within is stated by the constraints record and the money summary record. Why this was chosen is stated by the team plan record. That it works is shown by hr objective realization, which activity 7.1.3.1 computes. It is approved only by the decision rights record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the goal, constraints and money summary records. It is held to the decision rights, delegation and internal terms records. The human capital agent performs it. It writes the team plan record."
export const e7_1_2_13: Element = {
  id: "7.1.2.13", level: 4, parent: E7_1_2,
  pcf_id: 10433,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(DesignTemplate, { of: TeamPlan, words: "a workforce of agents, contractors and employees" }, {
    does: proposed({ record: Goal }, TEMPLATE_DRAFT),
    made_of: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    behaves: proposed({ none: "no record says how a workforce of each shape works in practice" }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Constraints }, { record: MoneySummary }], TEMPLATE_DRAFT),
    why: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    shown_by: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
