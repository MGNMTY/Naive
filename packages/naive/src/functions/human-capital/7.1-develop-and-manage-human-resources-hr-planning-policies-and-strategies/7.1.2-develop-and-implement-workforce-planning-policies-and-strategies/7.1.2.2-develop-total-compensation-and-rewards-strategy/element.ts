import { E7_1_2, E7_5_1_3, E7_5_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngagementAndRetentionIndicatorsComputation, Founder, PayComparisonComputation, WorkforceProgramsDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10425, name: "Develop total compensation and rewards strategy"
// APQC PCF 8.0, element 10425, definition: "Designing a plan that specifies the combination of wages, salaries, and benefits the employees receive in exchange for work. Define the total amount of compensation, in addition to the manner in which the compensation is paid and the purposes for which employees can receive bonuses, salary increases, incentives and non-monetary rewards."
// Ours, printed from the slots below, name: "Develop the strategy for everything people are given for their work"
// Ours, printed from the slots below, definition: "Develop the strategy for everything people are given for their work, so that the separate choices about everything people are given for their work pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the money summary record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from engagement and retention indicators, which activity 7.5.1.7 computes and pay comparison, which activity 7.5.1.3 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the goal, team plan, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2: Element = {
  id: "7.1.2.2", level: 4, parent: E7_1_2,
  pcf_id: 10425,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "everything people are given for their work" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, { computed: PayComparisonComputation, from: E7_5_1_3 }], TEMPLATE_DRAFT),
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
    { ref: DecisionRights, source: E7_1_2 },
    { ref: Delegation, source: E7_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
