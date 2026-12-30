import { E13_1_5, E13_3_2, E13_4_1, E13_4_4, E13_7, E13_7_1, E13_7_3_5, E13_7_3_8, E13_8_10, E13_8_11 } from "../../handles.ts";
import { E8_2_5 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { E5_1_1, E5_1_2 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent, PerformanceReportDocument, PerformanceTrendsComputation } from "../../../shared/owed.ts";
import { E1_3_1, E1_3_7 } from "../../../strategy/handles.ts";
import { E4_1_1, E4_1_8 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const MeasureReadingDue = owed("measure-reading-due", "trigger", "a schedule with no module yet", "a measure's frequency comes due");

// APQC PCF 8.0, element 20147, name: "Evaluate performance"
// APQC PCF 8.0, element 20147, definition: "Assessing process data, measures, and trends in an effort to evaluate process performance and identify possible improvements."
// Ours, printed from the slots below, name: "Evaluate the performance of each process and goal"
// Ours, printed from the slots below, definition: "Evaluate the performance of each process and goal, so that where each process and goal falls short is seen while there is still time to act. What was expected is stated by the metric record and the goal record. What happened is stated by the metric reading record. How far apart the two are is performance trends, which activity 13.7.3.5 computes. Why they differ is stated by the performance report record. What is done about it is stated by the request record that activity 13.7.3.8 writes. It starts when a measure's frequency comes due. It reads the metric, goal, money summary and strategic initiative records. The capabilities agent performs it. It writes the metric reading, metric, performance assessment, request and decision record records. It compiles performance report."
export const e13_7_3: Element = {
  id: "13.7.3", level: 3, parent: E13_7,
  pcf_id: 20147,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "each process and goal" }, {
    expected: proposed([{ record: Metric }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: PerformanceTrendsComputation, from: E13_7_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed({ record: Request, writer: E13_7_3_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: PerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: MeasureReadingDue }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E5_1_1,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_7_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
