import { E7_5_1, E7_5_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent, PayComparison, WorkforceProgramsDecision } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10499, name: "Develop benefits and rewards plan"
// APQC PCF 8.0, element 10499, definition: "Developing a plan for provision of rewards, commission, and benefits to employees. Plan health benefits, retirement benefits, wellness plans, and non- monetary benefits, etc."
// Ours, printed from the slots below, name: "Develop the plan for benefits and rewards on top of pay"
// Ours, printed from the slots below, definition: "Develop the plan for benefits and rewards on top of pay, so that those who work on benefits and rewards on top of pay reach one result by a date, and each knows their part. The result it is meant to reach is stated by the workforce programs decision. The work that gets there is stated by the compensation plan record. Who does each part is stated by nothing, because no record says who does each part of the benefits and rewards plan. By when each part is done is stated by nothing, because no record gives the dates of the benefits and rewards plan. The money and hours it may use are stated by the budget record. What it takes for granted is stated by nothing, because no record says what the benefits and rewards plan takes for granted. Whether it is on course is seen from engagement and retention indicators, which activity 7.5.1.7 computes. It is approved only by the decision rights record. It starts when the decision on total compensation and rewards is taken or a review of pay and rewards falls due. It reads the compensation plan, pay comparison and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_2: Element = {
  id: "7.5.1.2", level: 4, parent: E7_5_1,
  pcf_id: 10499,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: CompensationPlan, words: "benefits and rewards on top of pay" }, {
    result: proposed({ decision: WorkforceProgramsDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    who: proposed({ none: "no record says who does each part of the benefits and rewards plan" }, TEMPLATE_DRAFT),
    dates: proposed({ none: "no record gives the dates of the benefits and rewards plan" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the benefits and rewards plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: CompensationPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: PayComparison, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
