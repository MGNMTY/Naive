import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ObjectivePerformanceComputation, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_6, E1_2_6_3 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19954, name: "Establish baseline metrics"
// APQC PCF 8.0, element 19954, definition: "Establishing baselines that provide standards for assessing performance. Create metrics and KPI's for various functions/processes/activities based on organizational goals."
// Ours, printed from the slots below, name: "Define and first measure each metric of progress toward each goal of the business"
// Ours, printed from the slots below, definition: "Define and first measure each metric of progress toward each goal of the business, so that how progress toward each goal of the business is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the goal record. What is measured is stated by the goal record. It is worked out by the metric record. The latest reading is objective performance, which activity 1.2.6.3 computes. Later readings are compared with the goal record, the money summary record and the product market fit record. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the goal record. It starts when the mission is accepted, the long-term strategy is accepted or a period ends. It reads the goal, money summary and product market fit records. It is held to the exit criteria of the phase and venture phase records. The strategy agent performs it. It writes the goal record."
export const e1_2_6_2: Element = {
  id: "1.2.6.2", level: 4, parent: E1_2_6,
  pcf_id: 19954,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define and first measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Goal, words: "progress toward each goal of the business" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measured: proposed({ record: Goal }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
    baseline: proposed([{ record: Goal }, { record: MoneySummary }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    target: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Goal, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
