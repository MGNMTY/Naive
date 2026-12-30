import { E13_3_1_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../../shared/owed.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { QualityCharacteristic } from "../../../../../../records/types/quality-characteristic.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 17478, name: "Identify measurement methods"
// APQC PCF 8.0, element 17478, definition: "Using tools to measure quality. Use tools such as quality improvement oversight system tool, performance measurement tools, consumer information models/guides, and validation tools to effectively determine the quality levels."
// Ours, printed from the slots below, name: "Choose each metric of the quality a customer counts on"
// Ours, printed from the slots below, definition: "Choose each metric of the quality a customer counts on, so that how the quality a customer counts on is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record and the quality plan record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the quality plan record is written. It reads the quality characteristic, quality plan and requirement records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the metric and quality characteristic records."
export const e13_3_1_3_3: Element = {
  id: "13.3.1.3.3", level: 5, parent: E13_3_1_3,
  pcf_id: 17478,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: QualityPlan, words: "the quality a customer counts on" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Metric }, { record: QualityPlan }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Metric, type: "stored", place: "inside" },
    { record: QualityCharacteristic, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
