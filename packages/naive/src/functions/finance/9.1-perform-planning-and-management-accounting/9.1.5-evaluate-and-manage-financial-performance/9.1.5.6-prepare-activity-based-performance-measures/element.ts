import { E9_1_4_2, E9_1_5, E9_1_5_6 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CostDriverMeasuresComputation, FinanceAgent, FinancialPerformance, FinancialPerformanceComputation } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { PayRun } from "../../../../../records/types/pay-run.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { Timesheet } from "../../../../../records/types/timesheet.record.ts";

// APQC PCF 8.0, element 10787, name: "Prepare activity-based performance measures"
// APQC PCF 8.0, element 10787, definition: "Evaluating performance based on different sets of activities created by management to measure performance."
// Ours, printed from the slots below, name: "Prepare each metric of each kind of work"
// Ours, printed from the slots below, definition: "Prepare each metric of each kind of work, so that how each kind of work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the service engagement record and cost driver measures, which activity 9.1.4.2 computes. It is worked out by the metric record. The latest reading is financial performance, which activity 9.1.5.6 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a period ends or a new product is proposed. It reads the metric, metric reading, timesheet and pay run records. It is held to the decision rights record. The finance agent performs it. It computes financial performance."
export const e9_1_5_6: Element = {
  id: "9.1.5.6", level: 4, parent: E9_1_5,
  pcf_id: 10787,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: ServiceEngagement, words: "each kind of work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: ServiceEngagement }, { computed: CostDriverMeasuresComputation, from: E9_1_4_2 }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: FinancialPerformanceComputation, from: E9_1_5_6 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: FinancialPerformance, type: "computed", place: "inside", by: FinancialPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Timesheet, place: "inside" },
    { record: PayRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
