import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ForecastAccuracy, ForecastAccuracyComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_2, E4_1_2_7 } from "../../../handles.ts";
import { Forecast } from "../../../../../records/types/forecast.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10241, name: "Measure demand forecast accuracy"
// APQC PCF 8.0, element 10241, definition: "Calculating and inspecting the accuracy of demand forecasts. Use metrics to check the reliability of the forecasts created."
// Ours, printed from the slots below, name: "Measure each metric of accuracy in forecasting demand"
// Ours, printed from the slots below, definition: "Measure each metric of accuracy in forecasting demand, so that how accuracy in forecasting demand is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the forecast record and the sales order record. It is worked out by the metric record. The latest reading is forecast accuracy, which activity 4.1.2.7 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the forecast and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes forecast accuracy."
export const e4_1_2_7: Element = {
  id: "4.1.2.7", level: 4, parent: E4_1_2,
  pcf_id: 10241,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Forecast, words: "accuracy in forecasting demand" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Forecast }, { record: SalesOrder }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ForecastAccuracyComputation, from: E4_1_2_7 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ForecastAccuracy, type: "computed", place: "inside", by: ForecastAccuracyComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to check the reliability of the forecasts created", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
