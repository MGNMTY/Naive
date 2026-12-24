import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ObjectivePerformance, ObjectivePerformanceComputation, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_6, E1_2_6_3 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19955, name: "Monitor performance against objective"
// APQC PCF 8.0, element 19955, definition: "Defining methodology and frequency of assessment for measuring and monitoring performance of various functions/processes/activities against standard set goals."
// Ours, printed from the slots below, name: "Follow the performance of the whole business"
// Ours, printed from the slots below, definition: "Follow the performance of the whole business, so that where the whole business falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by the money summary record and the product market fit record. How far apart the two are is objective performance, which activity 1.2.6.3 computes. Why they differ is stated by nothing, because the figures show how far off a goal is, and no record says why. What is done about it is stated by the strategic initiative record. It starts when the goal record is written. It reads the goal, money summary and product market fit records. It is held to the exit criteria of the phase and venture phase records. The strategy agent performs it. It computes objective performance."
export const e1_2_6_3: Element = {
  id: "1.2.6.3", level: 4, parent: E1_2_6,
  pcf_id: 19955,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Goal, words: "the whole business" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ record: MoneySummary }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the figures show how far off a goal is, and no record says why" }, TEMPLATE_DRAFT),
    answer: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ObjectivePerformance, type: "computed", place: "inside", by: ObjectivePerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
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
