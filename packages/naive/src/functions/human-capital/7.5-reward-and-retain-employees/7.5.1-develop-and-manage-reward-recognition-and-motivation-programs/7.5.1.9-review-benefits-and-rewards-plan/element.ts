import { E7_5_1, E7_5_1_3, E7_5_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngagementAndRetentionIndicators, EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent, PayComparison, PayComparisonComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 21708, name: "Review benefits and rewards plan"
// APQC PCF 8.0, element 21708, definition: "Evaluating benefits and rewards plans to assess effectiveness, alignment with workforce needs, and consistency with organizational reward and recognition objectives."
// Ours, printed from the slots below, name: "Make the assessment of what the business offers on top of pay"
// Ours, printed from the slots below, definition: "Make the assessment of what the business offers on top of pay, so that whether what the business offers on top of pay is good enough is known from evidence, and something is done about it. What is looked at is stated by the compensation plan record. It is held against pay comparison, which activity 7.5.1.3 computes. The evidence is stated by engagement and retention indicators, which activity 7.5.1.7 computes. What was found is stated by the compensation plan record. Who judges is stated by the decision rights record. What is done about it is stated by the compensation plan record. It starts when the pay comparison record is written or the engagement and retention indicators record is written. It reads the compensation plan, pay comparison and engagement and retention indicators records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_9: Element = {
  id: "7.5.1.9", level: 4, parent: E7_5_1,
  pcf_id: 21708,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompensationPlan, words: "what the business offers on top of pay" }, {
    of: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    against: proposed({ computed: PayComparisonComputation, from: E7_5_1_3 }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: EngagementAndRetentionIndicatorsComputation, from: E7_5_1_7 }, TEMPLATE_DRAFT),
    found: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: CompensationPlan, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: PayComparison, place: "inside" },
    { record: EngagementAndRetentionIndicators, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess effectiveness , alignment with workforce needs , and consistency with organizational reward and recognition objectives", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
