import { E13_7_3, E13_7_3_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PerformanceReportDocument, PerformanceTrendsComputation } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";

// APQC PCF 8.0, element 10273, name: "Identify performance trends"
// APQC PCF 8.0, element 10273, definition: "Recognizing the trends in performance. Carefully and strategically assess the results in order to effectively spot the trends."
// Ours, printed from the slots below, name: "Find the information about which way each figure is moving"
// Ours, printed from the slots below, definition: "Find the information about which way each figure is moving, so that anyone who may see it can rely on what is on record about which way each figure is moving. What it says is stated by performance trends, which activity 13.7.3.5 computes. Where it comes from is stated by the metric reading record. What it is used for is stated by the performance report record. That it is right is shown by the metric reading record. Who may see and change it is stated by nothing, because nothing written says who may see a trend. How long it is kept is stated by nothing, because a trend is worked out again on each reading and never stored. It starts when a measure's frequency comes due. It reads the metric reading record. The capabilities agent performs it. It writes the metric reading and performance assessment records."
export const e13_7_3_5: Element = {
  id: "13.7.3.5", level: 4, parent: E13_7_3,
  pcf_id: 10273,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: MetricReading, words: "which way each figure is moving" }, {
    holds: proposed({ computed: PerformanceTrendsComputation, from: E13_7_3_5 }, TEMPLATE_DRAFT),
    source: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    used_for: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    correct: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    access: proposed({ none: "nothing written says who may see a trend" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a trend is worked out again on each reading and never stored" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: MetricReading, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: MetricReading, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("effectively spot the trends", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
