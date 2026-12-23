import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExitCriteriaOfThePhaseControl, InitiativePerformanceComputation, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_4, E1_3_4_3 } from "../../../handles.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 19982, name: "Identify business value drivers"
// APQC PCF 8.0, element 19982, definition: "Determining key indicators or factors responsible for driving business value. Key business value drivers comprise of operational, financial, and sustainability drivers."
// Ours, printed from the slots below, name: "Choose each metric of the value a strategic project adds"
// Ours, printed from the slots below, definition: "Choose each metric of the value a strategic project adds, so that how the value a strategic project adds is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the goal record. What is measured is stated by the strategic initiative record. It is worked out by the metric record. The latest reading is initiative performance, which activity 1.3.4.3 computes. Later readings are compared with the strategic initiative record. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the strategic initiative record. It starts when an initiative is selected. It reads the strategic initiative and goal records. It is held to the exit criteria of the phase record. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_4_1: Element = {
  id: "1.3.4.1", level: 4, parent: E1_3_4,
  pcf_id: 19982,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Goal, words: "the value a strategic project adds" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measured: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: InitiativePerformanceComputation, from: E1_3_4_3 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    target: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ExitCriteriaOfThePhaseControl, source: E1_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
