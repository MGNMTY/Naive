import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeliveredQuality, DeliveredQualityComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_5, E4_2_5_4 } from "../../../handles.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";

// APQC PCF 8.0, element 10302, name: "Monitor quality of product delivered"
// APQC PCF 8.0, element 10302, definition: "Track the performance of the suppliers on product quality. Use this information to further improve sourcing and supplier performance."
// Ours, printed from the slots below, name: "Track each metric of the quality of what suppliers deliver"
// Ours, printed from the slots below, definition: "Track each metric of the quality of what suppliers deliver, so that how the quality of what suppliers deliver is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the inspection record. It is worked out by the metric record. The latest reading is delivered quality, which activity 4.2.5.4 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the quality standard record and the metric record. Who answers for it is stated by the metric record. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the inspection record. It is held to the function switch and decision rights records. The supply chain agent performs it. It computes delivered quality."
export const e4_2_5_4: Element = {
  id: "4.2.5.4", level: 4, parent: E4_2_5,
  pcf_id: 10302,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Inspection, words: "the quality of what suppliers deliver" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: DeliveredQualityComputation, from: E4_2_5_4 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed([{ record: QualityStandard }, { record: Metric }], TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DeliveredQuality, type: "computed", place: "inside", by: DeliveredQualityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Inspection, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
