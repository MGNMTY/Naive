import { E13_3_2_1_2, E13_3_2_2, E13_3_2_2_2 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { PerformanceAssessment } from "../../../../../../records/types/performance-assessment.record.ts";

// APQC PCF 8.0, element 17489, name: "Summarize result(s)"
// APQC PCF 8.0, element 17489, definition: "Outlining the major facts and figures of the quality test results in order to provide insights and information. Use charts, tables, statistical test results, and written findings and conclusions in a summary of results."
// Ours, printed from the slots below, name: "Write the report on a finished round of quality tests"
// Ours, printed from the slots below, definition: "Write the report on a finished round of quality tests, so that its readers know how a finished round of quality tests stands, and can trust the figures without asking again. Who reads it is stated by the decision rights record. What they decide with it is stated by the disposition of a test result decision. The period it covers is stated by the quality plan record. What it says is stated by quality evaluation, which task 13.3.2.2.2 computes. Its figures come from quality evaluation, which task 13.3.2.1.2 computes. When it is due is stated by the quality plan record. Who stands behind it is stated by nothing, because code sums up the results, and no person signs the summary. It starts when the performance assessment record is written. It reads the performance assessment and quality evaluation records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_2_2: Element = {
  id: "13.3.2.2.2", level: 5, parent: E13_3_2_2,
  pcf_id: 17489,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.67), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: QualityEvaluation, words: "a finished round of quality tests" }, {
    readers: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    decides: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    content: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_2_2 }, TEMPLATE_DRAFT),
    source: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_2 }, TEMPLATE_DRAFT),
    due: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    signed_by: proposed({ none: "code sums up the results, and no person signs the summary" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: PerformanceAssessment, place: "inside" }, { record: QualityEvaluation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("provide insights", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
