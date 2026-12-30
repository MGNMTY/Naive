import { E13, E13_1, E13_1_4_1, E13_1_5, E13_1_5_1, E13_8_11 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, ImprovementOpportunitiesComputation, ProcessPerformanceReportDocument, ProcessTrainingRequest, QualityPlan } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";

const ProcessReviewDue = owed("process-review-due", "trigger", "a schedule with no module yet", "the weekly process review falls due");
const ReadingCrossedDecisionCriteria = owed("reading-crossed-decision-criteria", "trigger", "an event with no module yet", "a reading crosses its measure's decision criteria");

// APQC PCF 8.0, element 16392, name: "Manage process performance"
// APQC PCF 8.0, element 16392, definition: "Evaluating and handling the performance of business processes. Provide training to process owners. Support the execution of business processes. Measure and report the performance of the business processes."
// Ours, printed from the slots below, name: "Manage the performance of each process the business runs"
// Ours, printed from the slots below, definition: "Manage the performance of each process the business runs, so that where each process the business runs falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is the process performance report record. Why they differ is stated by the postmortem record. What is done about it is stated by improvement opportunities, which activity 13.1.5.1 computes and a process training request that activity 13.1.4.1 raises. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process, metric, metric reading and postmortem records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It writes the process and metric records. It raises a process training request. It compiles process performance report."
export const e13_1_4: Element = {
  id: "13.1.4", level: 3, parent: E13_1,
  pcf_id: 16392,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Process, words: "each process the business runs" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ record: ProcessPerformanceReportDocument }, TEMPLATE_DRAFT),
    causes: proposed({ record: Postmortem }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, { request: ProcessTrainingRequest, raised_by: E13_1_4_1 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: ProcessTrainingRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: QualityCharacteristic, source: E13 }, { ref: QualityPlan, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ProcessReviewDue },
    { kind: "event", ref: ReadingCrossedDecisionCriteria },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
