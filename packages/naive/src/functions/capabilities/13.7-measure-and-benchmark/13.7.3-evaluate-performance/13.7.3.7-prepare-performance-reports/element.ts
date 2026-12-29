import { E13_7_3, E13_7_3_5, E13_7_3_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PerformanceReportDocument, PerformanceTrendsComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10275, name: "Prepare performance reports"
// APQC PCF 8.0, element 10275, definition: "Creating reports that systematically record and represent the performance planning. Construct a detailed report specifying the performance, and include indicators such as the performance gaps, performance trends, and analysis."
// Ours, printed from the slots below, name: "Write the report on the period's performance"
// Ours, printed from the slots below, definition: "Write the report on the period's performance, so that its readers know how the period's performance stands, and can trust the figures without asking again. Who reads it is stated by nothing, because nothing written says who reads this report. What they decide with it is stated by the goal record and a request request that activity 13.7.3.8 raises. The period it covers is stated by the metric reading record. What it says is stated by the performance report record. Its figures come from the metric reading record, performance trends, which activity 13.7.3.5 computes and the goal record. When it is due is stated by the metric record. Who stands behind it is stated by the decision rights record. It starts when the metric reading record is written or the performance assessment record is written. It reads the goal, metric reading and performance assessment records. The capabilities agent performs it. It writes the request record. It compiles performance report."
export const e13_7_3_7: Element = {
  id: "13.7.3.7", level: 4, parent: E13_7_3,
  pcf_id: 10275,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Metric, words: "the period's performance" }, {
    readers: proposed({ none: "nothing written says who reads this report" }, TEMPLATE_DRAFT),
    decides: proposed([{ record: Goal }, { request: Request, raised_by: E13_7_3_8 }], TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { computed: PerformanceTrendsComputation, from: E13_7_3_5 }, { record: Goal }], TEMPLATE_DRAFT),
    due: proposed({ record: Metric }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: PerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["compiled", "stored"],
  inputs: proposed([
    { record: Goal, place: "inside" },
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
