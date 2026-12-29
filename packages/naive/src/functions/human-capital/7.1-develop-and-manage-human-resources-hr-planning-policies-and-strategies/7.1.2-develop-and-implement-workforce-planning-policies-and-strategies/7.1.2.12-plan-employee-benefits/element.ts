import { E7_1_2, E7_5_1_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, PayComparisonComputation, WorkforceProgramsDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10431, name: "Plan employee benefits"
// APQC PCF 8.0, element 10431, definition: "Planning benefits in kind (also called fringe benefits, perquisites, or perks). Include various types of non-wage compensations provided to employees in addition to normal wages or salaries."
// Ours, printed from the slots below, name: "Make the decision about which benefits to offer on top of pay"
// Ours, printed from the slots below, definition: "Make the decision about which benefits to offer on top of pay, so that the choice about which benefits to offer on top of pay is made once, by the one who may make it, for reasons that can be read later. The question is stated by the workforce programs decision. What could be chosen is stated by the workforce programs decision. The options are judged by the budget record and the money summary record. What is known about each option is stated by the people record and pay comparison, which activity 7.5.1.3 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the compensation plan record. It starts when the team plan is accepted or Strategy decides an organizational design. It reads the people, budget and money summary records. It is held to the decision rights and delegation records. The founder performs it. It records the workforce programs decision."
export const e7_1_2_12: Element = {
  id: "7.1.2.12", level: 4, parent: E7_1_2,
  pcf_id: 10431,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: CompensationPlan, words: "which benefits to offer on top of pay" }, {
    question: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: People }, { computed: PayComparisonComputation, from: E7_5_1_3 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceProgramsDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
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
