import { E13_3_1, E13_3_2_1_1, E13_3_4_5 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EqmsAssessmentComputation, Founder, QualityEvaluationComputation, QualityPlan } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 17481, name: "Finalize quality plan"
// APQC PCF 8.0, element 17481, definition: "Establishing how the critical-to-quality characteristics will be achieved, controlled, ensured, and managed throughout the lifecycle of a product/service. Address quality requirements and critical-to-quality characteristics. Conduct a preventive quality assessment. Describe how to verify the product/service, verification criteria, and response to nonconformance. Keep records to demonstrate conformity."
// Ours, printed from the slots below, name: "Finish the plan for the quality of a product over its whole life"
// Ours, printed from the slots below, definition: "Finish the plan for the quality of a product over its whole life, so that those who work on the quality of a product over its whole life reach one result by a date, and each knows their part. The result it is meant to reach is stated by the quality plan record. The work that gets there is stated by the quality plan record. Who does each part is stated by the quality plan record. By when each part is done is stated by the quality plan record. The money and hours it may use are stated by nothing, because no record sets money or hours aside for quality work. What it takes for granted is stated by nothing, because no record says what the quality plan takes for granted. Whether it is on course is seen from quality evaluation, which task 13.3.2.1.1 computes and eqms assessment, which activity 13.3.4.5 computes. It is approved only by the decision rights record. It starts when the quality characteristic record is written. It reads the quality characteristic and quality plan records. It is held to the values and decision rights records. The founder performs it. It writes the decision record, metric, process and request records."
export const e13_3_1_5: Element = {
  id: "13.3.1.5", level: 4, parent: E13_3_1,
  pcf_id: 17481,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("finish", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: QualityPlan, words: "the quality of a product over its whole life" }, {
    result: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    work: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money or hours aside for quality work" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the quality plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, { computed: EqmsAssessmentComputation, from: E13_3_4_5 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: QualityCharacteristic, place: "inside" }, { record: QualityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Values, source: E13_3_1 },
    { ref: DecisionRights, source: E13_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to demonstrate conformity", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
