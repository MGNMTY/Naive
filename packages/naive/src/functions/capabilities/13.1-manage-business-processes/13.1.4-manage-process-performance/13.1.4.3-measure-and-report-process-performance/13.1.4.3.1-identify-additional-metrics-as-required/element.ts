import { E13_1_4_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../../shared/owed.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 20141, name: "Identify additional metrics as required"
// APQC PCF 8.0, element 20141, definition: "Determining the need for additional performance indicators that would be necessary to successfully achieve the business goal."
// Ours, printed from the slots below, name: "Add each metric of a process that today's figures do not explain"
// Ours, printed from the slots below, definition: "Add each metric of a process that today's figures do not explain, so that how a process that today's figures do not explain is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading the later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the weekly process review falls due or a reading crosses its measure's decision criteria. It reads the process and metric records. It is held to the quality characteristic and quality plan records. The capabilities agent performs it. It writes the metric record."
export const e13_1_4_3_1: Element = {
  id: "13.1.4.3.1", level: 5, parent: E13_1_4_3,
  pcf_id: 20141,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("add", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Process, words: "a process that today's figures do not explain" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading the later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
