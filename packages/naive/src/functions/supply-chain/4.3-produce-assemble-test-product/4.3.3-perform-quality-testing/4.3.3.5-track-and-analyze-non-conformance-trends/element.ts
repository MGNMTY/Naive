import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { NonconformanceTrend, NonconformanceTrendComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_3, E4_3_3_5 } from "../../../handles.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 12045, name: "Track and analyze non-conformance trends"
// APQC PCF 8.0, element 12045, definition: "Managing and monitoring the occurrences of problems with a process or product. It is important that nonconformance occurrences are tracked in a standardized way so the data can easily be reviewed to assess the impact of the problem. Ongoing analysis of trends in nonconformance gives an organization the ability to make process changes to reduce the incidence and cost of nonconformances."
// Ours, printed from the slots below, name: "Track each metric of the rate of failed tests and reported faults"
// Ours, printed from the slots below, definition: "Track each metric of the rate of failed tests and reported faults, so that how the rate of failed tests and reported faults is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the inspection record and the support case record. It is worked out by nonconformance trend, which activity 4.3.3.5 computes. The latest reading is nonconformance trend, which activity 4.3.3.5 computes. Later readings are compared with nothing, because no record fixes the reading a trend is compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the inspection record is written. It reads the inspection and support case records. It is held to the function switch record and the rule that no result is reported from equipment past its calibration date. The supply chain agent performs it. It computes nonconformance trend."
export const e4_3_3_5: Element = {
  id: "4.3.3.5", level: 4, parent: E4_3_3,
  pcf_id: 12045,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Inspection, words: "the rate of failed tests and reported faults" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Inspection }, { record: SupportCase }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record fixes the reading a trend is compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: NonconformanceTrend, type: "computed", place: "inside", by: NonconformanceTrendComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Inspection, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess the impact of the problem", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
