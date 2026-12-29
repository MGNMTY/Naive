import { E7_5_1, E7_5_1_3, E7_5_1_7 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EngagementAndRetentionIndicators, EngagementAndRetentionIndicatorsComputation, HumanCapitalAgent, PayComparison, PayComparisonComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10511, name: "Review compensation plan"
// APQC PCF 8.0, element 10511, definition: "Analyzing existing compensation plans and making changes necessary to continue to retain employees."
// Ours, printed from the slots below, name: "Make the assessment of the pay plan"
// Ours, printed from the slots below, definition: "Make the assessment of the pay plan, so that whether the pay plan is good enough is known from evidence, and something is done about it. What is looked at is stated by the compensation plan record. It is held against pay comparison, which activity 7.5.1.3 computes and the budget record. The evidence is stated by engagement and retention indicators, which activity 7.5.1.7 computes. What was found is stated by the compensation plan record. Who judges is stated by the decision rights record. What is done about it is stated by the compensation plan record. It starts when the pay comparison record is written or the engagement and retention indicators record is written. It reads the compensation plan, pay comparison, engagement and retention indicators and budget records. It is held to the decision rights record. The human capital agent performs it. It writes the compensation plan record."
export const e7_5_1_8: Element = {
  id: "7.5.1.8", level: 4, parent: E7_5_1,
  pcf_id: 10511,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompensationPlan, words: "the pay plan" }, {
    of: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    against: proposed([{ computed: PayComparisonComputation, from: E7_5_1_3 }, { record: Budget }], TEMPLATE_DRAFT),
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
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to continue to retain employees", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
