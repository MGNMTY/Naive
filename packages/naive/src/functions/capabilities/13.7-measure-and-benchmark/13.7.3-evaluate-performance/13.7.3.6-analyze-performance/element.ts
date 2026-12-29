import { E13_7_3, E13_7_3_5, E13_7_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PerformanceReportDocument, PerformanceTrendsComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10274, name: "Analyze performance"
// APQC PCF 8.0, element 10274, definition: "Evaluating the gaps between achieved and benchmarked performance. Analyze how performance differs from the optimal or expected performance."
// Ours, printed from the slots below, name: "Analyze the performance of work that missed its target"
// Ours, printed from the slots below, definition: "Analyze the performance of work that missed its target, so that where work that missed its target falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is performance trends, which activity 13.7.3.5 computes. Why they differ is stated by the performance report record. What is done about it is stated by a request request that activity 13.7.3.8 raises. It starts when the metric record is written or the metric reading record is written. It reads the metric, metric reading and performance assessment records. The capabilities agent performs it. It writes the performance assessment and decision record records. It compiles performance report."
export const e13_7_3_6: Element = {
  id: "13.7.3.6", level: 4, parent: E13_7_3,
  pcf_id: 10274,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "work that missed its target" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: PerformanceTrendsComputation, from: E13_7_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed({ request: Request, raised_by: E13_7_3_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: PerformanceReportDocument, type: "compiled", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ],
  output_types: ["compiled", "stored"],
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
