import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { MetricTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ExitCriteriaOfThePhaseControl, InitiativePerformanceComputation, StrategyAgent } from "../../../shared/owed.ts";
import { E1, E1_3, E1_3_4_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { InitiativePerformance } from "../../../../records/types/initiative-performance.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";

const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const InitiativeSelected = owed("initiative-selected", "trigger", "an event with no module yet", "an initiative is selected");

// APQC PCF 8.0, element 10060, name: "Establish high-level measures"
// APQC PCF 8.0, element 10060, definition: "Devising measures to examine strategic projects. Formulate evaluation criteria to assess the strategic initiatives for the level of impact."
// Ours, printed from the slots below, name: "Set and follow each metric of each chosen strategic project"
// Ours, printed from the slots below, definition: "Set and follow each metric of each chosen strategic project, so that how each chosen strategic project is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the goal record. What is measured is stated by the strategic initiative record. It is worked out by the metric record. The latest reading is initiative performance, which activity 1.3.4.3 computes. Later readings are compared with the strategic initiative record. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the strategic initiative record. It starts when an initiative is selected. It reads the goal, money summary and product market fit records. It is held to the exit criteria of the phase record. The strategy agent performs it. It writes the strategic initiative and initiative performance records."
export const e1_3_4: Element = {
  id: "1.3.4", level: 3, parent: E1_3,
  pcf_id: 10060,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set and follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: StrategicInitiative, words: "each chosen strategic project" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measured: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: InitiativePerformanceComputation, from: E1_3_4_3 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    target: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: InitiativePerformance, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ExitCriteriaOfThePhaseControl, source: E1 }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: InitiativeSelected }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
