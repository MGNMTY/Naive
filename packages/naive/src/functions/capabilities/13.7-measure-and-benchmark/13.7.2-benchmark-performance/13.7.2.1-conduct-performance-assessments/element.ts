import { E13_7_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BenchmarkSourcesDecision, CapabilitiesAgent } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";

// APQC PCF 8.0, element 11083, name: "Conduct performance assessments"
// APQC PCF 8.0, element 11083, definition: "Measuring, researching, and recording the performance of people, processes, mechanisms, or other areas of the business that the organization wants to benchmark or track."
// Ours, printed from the slots below, name: "Make the assessment of each area of work the business wants to compare"
// Ours, printed from the slots below, definition: "Make the assessment of each area of work the business wants to compare, so that whether each area of work the business wants to compare is good enough is known from evidence, and something is done about it. What is looked at is stated by the metric record. It is held against the metric record. The evidence is stated by the metric reading record. What was found is stated by the benchmark comparison record. Who judges is stated by nothing, because code takes the figure from the readings and nobody is named to judge it. What is done about it is stated by the benchmark sources decision. It starts when a measure has a year of readings or the benchmark review falls due. It reads the metric and metric reading records. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison and performance assessment records."
export const e13_7_2_1: Element = {
  id: "13.7.2.1", level: 4, parent: E13_7_2,
  pcf_id: 11083,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.41), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Metric, words: "each area of work the business wants to compare" }, {
    of: proposed({ record: Metric }, TEMPLATE_DRAFT),
    against: proposed({ record: Metric }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    found: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    by: proposed({ none: "code takes the figure from the readings and nobody is named to judge it" }, TEMPLATE_DRAFT),
    next: proposed({ decision: BenchmarkSourcesDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }, { record: PerformanceAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to benchmark or track", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
