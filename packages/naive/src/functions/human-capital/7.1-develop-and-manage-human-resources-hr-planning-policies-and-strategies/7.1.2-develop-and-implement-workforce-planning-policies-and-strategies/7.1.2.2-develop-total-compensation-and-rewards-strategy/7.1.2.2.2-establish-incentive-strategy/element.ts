import { E7_1_2_2 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { Founder, ObjectivePerformanceComputation, WorkforceProgramsDecision } from "../../../../../shared/owed.ts";
import { Budget } from "../../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../../records/types/delegation.record.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";
import { CompensationPlan } from "../../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10210, name: "Establish incentive strategy"
// APQC PCF 8.0, element 10210, definition: "Creating a scheme of rewards and recognition for employees to promote a results-based culture. Create specific incentives to reach desired outcomes, such as landing key clients, growing the customer base, providing exceptional servicing, and increasing profit margins."
// Ours, printed from the slots below, name: "Set the strategy for bonuses and other incentives"
// Ours, printed from the slots below, definition: "Set the strategy for bonuses and other incentives, so that the separate choices about bonuses and other incentives pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the budget record and the money summary record. The approach chosen is stated by the workforce programs decision. What it chooses not to do is stated by the workforce programs decision. Why it should work is stated by the workforce programs decision. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the decision rights record. It starts when the team plan record is written. It reads the goal and budget records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_2_2: Element = {
  id: "7.1.2.2.2", level: 5, parent: E7_1_2_2,
  pcf_id: 10210,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: CompensationPlan, words: "bonuses and other incentives" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    approach: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_2_2 },
    { ref: Delegation, source: E7_1_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for employees to promote a results - based culture", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
