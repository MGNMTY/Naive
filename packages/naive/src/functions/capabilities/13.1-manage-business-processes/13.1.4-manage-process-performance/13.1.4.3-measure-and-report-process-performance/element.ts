import { E13_1_4, E13_1_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ImprovementOpportunitiesComputation, ProcessPerformanceReportDocument, QualityPlan } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";

// APQC PCF 8.0, element 16395, name: "Measure and report process performance"
// APQC PCF 8.0, element 16395, definition: "Defining and using performance indicators to consider the financial perspective, customer perspective, internal process perspective, and learning perspective of the organization."
// Ours, printed from the slots below, name: "Write the report on the running of each process"
// Ours, printed from the slots below, definition: "Write the report on the running of each process, so that its readers know how the running of each process stands, and can trust the figures without asking again. Who reads it is stated by the process record. What they decide with it is stated by improvement opportunities, which activity 13.1.5.1 computes. The period it covers is stated by the metric reading record. What it says is stated by the process performance report record. Its figures come from the metric reading record and the postmortem record. When it is due is stated by the metric record. Who stands behind it is stated by the process record. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process, metric, metric reading and postmortem records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It writes the process and metric records. It compiles process performance report."
export const e13_1_4_3: Element = {
  id: "13.1.4.3", level: 4, parent: E13_1_4,
  pcf_id: 16395,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.48), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ProcessPerformanceReportDocument, words: "the running of each process" }, {
    readers: proposed({ record: Process }, TEMPLATE_DRAFT),
    decides: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: ProcessPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { record: Postmortem }], TEMPLATE_DRAFT),
    due: proposed({ record: Metric }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: QualityCharacteristic, source: E13_1_4 }, { ref: QualityPlan, source: E13_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
