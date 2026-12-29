import { E13_3_2, E13_3_2_1_1, E13_3_2_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 17483, name: "Test against quality plan"
// APQC PCF 8.0, element 17483, definition: "Examining the quality of organizational processes. Conduct tests. Collect information and data. Record the results of these tests. Determine the dispositions of the test results."
// Ours, printed from the slots below, name: "Run the assessment of a sample tested against the quality plan"
// Ours, printed from the slots below, definition: "Run the assessment of a sample tested against the quality plan, so that whether a sample tested against the quality plan is good enough is known from evidence, and something is done about it. What is looked at is stated by the quality plan record. It is held against the quality plan record. The evidence is stated by the metric reading record. What was found is stated by quality evaluation, which task 13.3.2.1.1 computes and quality evaluation, which task 13.3.2.1.2 computes. Who judges is stated by nothing, because code compares the result with the quality plan, and no person judges it. What is done about it is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality characteristic, quality plan and metric reading records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It writes the metric reading and request records. It computes quality evaluation."
export const e13_3_2_1: Element = {
  id: "13.3.2.1", level: 4, parent: E13_3_2,
  pcf_id: 17483,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: QualityEvaluation, words: "a sample tested against the quality plan" }, {
    of: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    found: proposed([{ computed: QualityEvaluationComputation, from: E13_3_2_1_1 }, { computed: QualityEvaluationComputation, from: E13_3_2_1_2 }], TEMPLATE_DRAFT),
    by: proposed({ none: "code compares the result with the quality plan, and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["computed", "stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityCharacteristic, source: E13_3_2 }, { ref: QualityPlan, source: E13_3_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
