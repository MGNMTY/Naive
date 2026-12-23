// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1, E1_3, E1_3_4, E1_3_4_3, E1_3_6 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { MetricTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExecutionReviewComputation = owed("execution-review", "computation", "a computation with no module yet");
const InitiativePerformanceComputation = owed("initiative-performance", "computation", "a computation with no module yet");
const ExitCriteriaOfThePhaseControl = owed("exit-criteria-of-the-phase", "control", "a rule the function views name, with no module yet", "exit criteria of the phase");
const KeepChangeOrStopDecision = owed("keep-change-or-stop", "decision", "a decision kind with no module yet", "keep, change or stop");
const InitiativePerformance = owed("initiative-performance", "record-type", "a derived record type with no module yet");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InitiativeSelected = owed("initiative-selected", "trigger", "an event with no module yet", "an initiative is selected");

// APQC PCF 8.0, element 10060, name: "Establish high-level measures"
// APQC PCF 8.0, element 10060, definition: "Devising measures to examine strategic projects. Formulate evaluation criteria to assess the strategic initiatives for the level of impact."
// Ours, printed from the slots below, name: "Set and follow each metric of each chosen strategic project"
// Ours, printed from the slots below, definition: "Set and follow each metric of each chosen strategic project, so that how each chosen strategic project is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the goal record. What is measured is stated by the strategic initiative record. It is worked out by the metric record. The latest reading is initiative performance, which activity 1.3.4.3 computes. Later readings are compared with the strategic initiative record. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the strategic initiative record. It starts when an initiative is selected. It reads the goal, money summary and product market fit records. It is held to the exit criteria of the phase record. The strategy agent performs it. It writes the strategic initiative record. It computes initiative performance."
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
    { record: InitiativePerformance, type: "computed", place: "inside", by: InitiativePerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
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

// APQC PCF 8.0, element 19984, name: "Monitor performance against baselines"
// APQC PCF 8.0, element 19984, definition: "Overseeing the progress of activities to ensure they are on-course and on- schedule in meeting the objectives and performance targets against Establish baselines for business value drivers [19983]."
// Ours, printed from the slots below, name: "Follow the performance of each strategic project"
// Ours, printed from the slots below, definition: "Follow the performance of each strategic project, so that where each strategic project falls short is seen while there is still time to act. What was expected is stated by the strategic initiative record. What happened is stated by the money summary record and the product market fit record. How far apart the two are is initiative performance, which activity 1.3.4.3 computes. Why they differ is stated by execution review, which process 1.3.6 computes. What is done about it is stated by the keep, change or stop decision. It starts when the strategic initiative record is written. It reads the strategic initiative, money summary and product market fit records. It is held to the exit criteria of the phase record. The strategy agent performs it. It computes initiative performance."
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
  outputs: proposed([{ record: InitiativePerformance, type: "computed", place: "inside", by: InitiativePerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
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
