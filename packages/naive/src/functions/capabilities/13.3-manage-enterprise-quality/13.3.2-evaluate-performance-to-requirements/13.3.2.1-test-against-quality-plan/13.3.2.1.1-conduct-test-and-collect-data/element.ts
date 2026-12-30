import { E13_3_2_1, E13_3_2_1_1 } from "../../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, DispositionDecision, QualityEvaluation, QualityEvaluationComputation, QualityPlan } from "../../../../../shared/owed.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 17484, name: "Conduct test and collect data"
// APQC PCF 8.0, element 17484, definition: "Evaluating quality performance through periodic or episodic testing against the established standards for quality characteristics. For periodic testing, design a schedule with sufficient time to make any required adjustments to the process or system to maintain the desired level of quality. For episodic testing, conduct a test whenever a known non-conformance or fault occurs, which results in outputs or outcomes known to be unsatisfactory to performance requirements."
// Ours, printed from the slots below, name: "Run the controls on a sample that is due for testing"
// Ours, printed from the slots below, definition: "Run the controls on a sample that is due for testing, so that a mistake or a fraud in a sample that is due for testing is stopped, or seen soon after. The risk it holds down is stated by the quality plan record. What it checks or limits is stated by the quality plan record. It is performed by the quality plan record. When it runs is stated by the quality plan record. That it ran is shown by the metric reading record and quality evaluation, which task 13.3.2.1.1 computes. What follows when it fails is stated by the disposition of a test result decision. It starts when a sample in the sampling plan falls due or a release is deployed. It reads the quality characteristic, quality plan and metric reading records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It computes quality evaluation."
export const e13_3_2_1_1: Element = {
  id: "13.3.2.1.1", level: 5, parent: E13_3_2_1,
  pcf_id: 17484,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.4), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: QualityEvaluation, words: "a sample that is due for testing" }, {
    risk: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    when: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MetricReading }, { computed: QualityEvaluationComputation, from: E13_3_2_1_1 }], TEMPLATE_DRAFT),
    failed: proposed({ decision: DispositionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: QualityEvaluation, type: "computed", place: "inside", by: QualityEvaluationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityCharacteristic, source: E13_3_2_1 }, { ref: QualityPlan, source: E13_3_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
