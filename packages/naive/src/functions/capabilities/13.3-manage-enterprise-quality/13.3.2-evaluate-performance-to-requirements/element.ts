import { E13, E13_1_5, E13_3, E13_3_2_1_1, E13_3_3, E13_4_1, E13_4_4, E13_8_10, E13_8_11 } from "../../handles.ts";
import { E12_3_2 } from "../../../external-relationships/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation, QualityPlan, ReleaseDeployed } from "../../../shared/owed.ts";
import { E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

const QualitySampleDue = owed("quality-sample-due", "trigger", "a schedule with no module yet", "a sample in the sampling plan falls due");

// APQC PCF 8.0, element 17482, name: "Evaluate performance to requirements"
// APQC PCF 8.0, element 17482, definition: "Analyzing if the performance of the quality plan has achieved the estimated and desired requirements. Conduct tests against the quality plan. Assess the results of these tests."
// Ours, printed from the slots below, name: "Make the assessment of the quality of a product or a process"
// Ours, printed from the slots below, definition: "Make the assessment of the quality of a product or a process, so that whether the quality of a product or a process is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the process record. It is held against the quality plan record. The evidence is stated by the metric reading record, the bug record and the support case record. What was found is stated by quality evaluation, which task 13.3.2.1.1 computes. Who judges is stated by the decision rights record. What is done about it is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality characteristic, quality plan, metric reading, bug and support case records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It writes the performance assessment, metric reading and request records. It records the disposition of a test result decision. It computes quality evaluation."
export const e13_3_2: Element = {
  id: "13.3.2", level: 3, parent: E13_3,
  pcf_id: 17482,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "the quality of a product or a process" }, {
    of: proposed([{ record: Product }, { record: Process }], TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MetricReading }, { record: Bug }, { record: SupportCase }], TEMPLATE_DRAFT),
    found: proposed({ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation },
    { record: DispositionDecision, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: QualityCharacteristic, source: E13 }, { ref: QualityPlan, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: QualitySampleDue },
    { kind: "event", ref: ReleaseDeployed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E12_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
