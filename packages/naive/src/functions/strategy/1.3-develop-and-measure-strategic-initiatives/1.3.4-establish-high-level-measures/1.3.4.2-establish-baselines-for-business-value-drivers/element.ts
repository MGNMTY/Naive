import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_4 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19983, name: "Establish baselines for business value drivers"
// APQC PCF 8.0, element 19983, definition: "Establishing baseline measures that provide standards for assessing performance of Identify business value drivers [19982]."
// Ours, printed from the slots below, name: "Take the first reading of each metric of the value a strategic project adds"
// Ours, printed from the slots below, definition: "Take the first reading of each metric of the value a strategic project adds, so that how the value a strategic project adds is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the strategic initiative record. What is measured is stated by the strategic initiative record. It is worked out by the metric record. The latest reading is the money summary record and the product market fit record. Later readings are compared with the strategic initiative record. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the strategic initiative record. It starts when an initiative is selected. It reads the strategic initiative, money summary and product market fit records. It is held to the exit criteria of the phase record. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_4_2: Element = {
  id: "1.3.4.2", level: 4, parent: E1_3_4,
  pcf_id: 19983,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("take the first reading of", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: StrategicInitiative, words: "the value a strategic project adds" }, {
    question: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    measured: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed([{ record: MoneySummary }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    baseline: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    target: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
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
