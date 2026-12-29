import { E7_1_2_2, E7_5_1_3 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder, PayComparisonComputation, WorkforceProgramsDecision } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";
import { TeamPlan } from "../../../../../../records/types/team-plan.record.ts";
import { CompensationPlan } from "../../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 21644, name: "Establish wages, salaries, and benefits strategy"
// APQC PCF 8.0, element 21644, definition: "Defining the strategic approach for wages, salaries, and benefits to support workforce attraction, retention, performance, and alignment with organizational objectives and market conditions."
// Ours, printed from the slots below, name: "Set the strategy for wages, salaries and benefits"
// Ours, printed from the slots below, definition: "Set the strategy for wages, salaries and benefits, so that the separate choices about wages, salaries and benefits pull the same way. The goal it serves is stated by the goal record and the team plan record. What stands in the way is stated by the budget record and the money summary record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from pay comparison, which activity 7.5.1.3 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the goal, team plan, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2_1: Element = {
  id: "7.1.2.2.1", level: 5, parent: E7_1_2_2,
  pcf_id: 21644,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "wages, salaries and benefits" }, {
    end: proposed([{ record: Goal }, { record: TeamPlan }], TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PayComparisonComputation, from: E7_5_1_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2_2 },
    { ref: Delegation, source: E7_1_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support workforce attraction", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
