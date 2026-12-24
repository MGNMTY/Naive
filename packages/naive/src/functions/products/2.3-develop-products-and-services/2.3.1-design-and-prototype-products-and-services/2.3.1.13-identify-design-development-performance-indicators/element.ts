import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10091, name: "Identify design/development performance indicators"
// APQC PCF 8.0, element 10091, definition: "Identifying performance parameters. Determine the parameters to measure performance of the design and development of the product/service concepts into prototypes."
// Ours, printed from the slots below, name: "Choose each metric of the work of designing and building a product"
// Ours, printed from the slots below, definition: "Choose each metric of the work of designing and building a product, so that how the work of designing and building a product is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the product capability record and the goal record. Who answers for it is stated by the metric record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability and requirement records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_13: Element = {
  id: "2.3.1.13", level: 4, parent: E2_3_1,
  pcf_id: 10091,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ProductCapability, words: "the work of designing and building a product" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed([{ record: ProductCapability }, { record: Goal }], TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to measure performance of the design and development of the product / service concepts into prototypes", DEFINITION_CUE, 0.96),
  arrows: derived(readersOfWhatItWrites),
};
