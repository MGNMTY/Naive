import { E13_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 10272, name: "Calculate performance measures"
// APQC PCF 8.0, element 10272, definition: "Measuring the performance of process planning. Quantify the performance, record results of the performance tests, and report them to the appropriate authority."
// Ours, printed from the slots below, name: "Calculate each metric of the period that has just ended"
// Ours, printed from the slots below, definition: "Calculate each metric of the period that has just ended, so that how the period that has just ended is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the metric record is written. It reads the metric and money summary records. The capabilities agent performs it. It writes the metric reading record."
export const e13_7_3_4: Element = {
  id: "13.7.3.4", level: 4, parent: E13_7_3,
  pcf_id: 10272,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: MetricReading, words: "the period that has just ended" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MetricReading, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
