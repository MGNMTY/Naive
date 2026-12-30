import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExecutionReviewComputation, InitiativePerformanceComputation, KeepChangeOrStopDecision, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_4, E1_3_4_3, E1_3_6 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { InitiativePerformance } from "../../../../../records/types/initiative-performance.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 19984, name: "Monitor performance against baselines"
// APQC PCF 8.0, element 19984, definition: "Overseeing the progress of activities to ensure they are on-course and on- schedule in meeting the objectives and performance targets against Establish baselines for business value drivers [19983]."
// Ours, printed from the slots below, name: "Follow the performance of each strategic project"
// Ours, printed from the slots below, definition: "Follow the performance of each strategic project, so that where each strategic project falls short is seen while there is still time to act. What was expected is stated by the strategic initiative record. What happened is stated by the money summary record and the product market fit record. How far apart the two are is initiative performance, which activity 1.3.4.3 computes. Why they differ is stated by execution review, which process 1.3.6 computes. What is done about it is stated by the keep, change or stop decision. It starts when the strategic initiative record is written. It reads the strategic initiative, money summary and product market fit records. It is held to the exit criteria of the phase record. The strategy agent performs it. It writes the initiative performance record."
export const e1_3_4_3: Element = {
  id: "1.3.4.3", level: 4, parent: E1_3_4,
  pcf_id: 19984,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: StrategicInitiative, words: "each strategic project" }, {
    expected: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    happened: proposed([{ record: MoneySummary }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    gap: proposed({ computed: InitiativePerformanceComputation, from: E1_3_4_3 }, TEMPLATE_DRAFT),
    causes: proposed({ computed: ExecutionReviewComputation, from: E1_3_6 }, TEMPLATE_DRAFT),
    answer: proposed({ decision: KeepChangeOrStopDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  // Declared, not proposed: that this activity writes initiative-performance was agreed on 2026-12-26 (docs/master/builds/strategy-record-types.json).
  outputs: [{ record: InitiativePerformance, type: "stored", place: "inside" }],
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
  purpose: proposed("ensure they are on - course", DEFINITION_CUE, 0.98),
  arrows: derived(readersOfWhatItWrites),
};
