import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_2_1, E5_2_1_8 } from "../../../handles.ts";
import { ResourceForecastAccuracy, ResourceForecastAccuracyComputation, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { ServiceRun } from "../../../../../records/types/service-run.record.ts";

// APQC PCF 8.0, element 20049, name: "Measure forecast accuracy"
// APQC PCF 8.0, element 20049, definition: "Analyzing forecasting against actuals to determine accuracy. Modify forecasting to align with actual need."
// Ours, printed from the slots below, name: "Work out each metric of the forecast of delivery work"
// Ours, printed from the slots below, definition: "Work out each metric of the forecast of delivery work, so that how the forecast of delivery work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the forecast record, the service engagement record and the service run record. It is worked out by the metric record. The latest reading is resource forecast accuracy, which activity 5.2.1.8 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the forecast, service engagement and service run records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes resource forecast accuracy."
export const e5_2_1_8: Element = {
  id: "5.2.1.8", level: 4, parent: E5_2_1,
  pcf_id: 20049,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Forecast, words: "the forecast of delivery work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Forecast }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourceForecastAccuracy, type: "computed", place: "inside", by: ResourceForecastAccuracyComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine accuracy", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
