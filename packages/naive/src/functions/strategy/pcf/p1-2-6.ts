// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1, E1_2, E1_2_6, E1_2_6_3 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { GoalTemplate, MetricTemplate, PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ObjectivePerformanceComputation = owed("objective-performance", "computation", "a computation with no module yet");
const ExitCriteriaOfThePhaseControl = owed("exit-criteria-of-the-phase", "control", "a rule the function views name, with no module yet", "exit criteria of the phase");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const ObjectivePerformance = owed("objective-performance", "record-type", "a derived record type with no module yet");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const LongTermStrategyAccepted = owed("long-term-strategy-accepted", "trigger", "an event with no module yet", "the long-term strategy is accepted");
const MissionAccepted = owed("mission-accepted", "trigger", "an event with no module yet", "the mission is accepted");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10042, name: "Develop and set organizational objectives"
// APQC PCF 8.0, element 10042, definition: "Developing overall goals for the organization that helps in accomplishing its mission. Formulate organization-wide targets in the near to middle term, which will accumulate and propel the organization to realize its long-term objectives, as outlined in Develop an overall mission statement [10037]. Enlist business unit heads or equivalent personnel, in close collaboration with senior management executives."
// Ours, printed from the slots below, name: "Set and follow each goal for the whole business"
// Ours, printed from the slots below, definition: "Set and follow each goal for the whole business, so that everyone working on the whole business can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the mission record and the long term strategy record. It is set, and changed, only by the decision rights record. It starts when the mission is accepted, the long-term strategy is accepted or a period ends. It reads the mission, long term strategy, venture goal, money summary and product market fit records. It is held to the exit criteria of the phase and venture phase records. The strategy agent performs it. It writes the goal record. It computes objective performance."
export const e1_2_6: Element = {
  id: "1.2.6", level: 3, parent: E1_2,
  pcf_id: 10042,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set and follow", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Goal, words: "the whole business" }, {
    true_when: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Mission }, { record: LongTermStrategy }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Goal, type: "stored", place: "inside" },
    { record: ObjectivePerformance, type: "computed", place: "inside", by: ObjectivePerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: VentureGoal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ExitCriteriaOfThePhaseControl, source: E1 },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MissionAccepted },
    { kind: "event", ref: LongTermStrategyAccepted },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_4_2,"kind":"control"},{"to":E5_3_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19953, name: "Identify organizational objectives"
// APQC PCF 8.0, element 19953, definition: "Creating and developing strategic objectives that establishes a process to outline expected outcomes and guide employees' efforts."
// Ours, printed from the slots below, name: "Write down each goal for reaching the mission"
// Ours, printed from the slots below, definition: "Write down each goal for reaching the mission, so that everyone working on reaching the mission can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the goal record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the mission record and the venture goal record. It is set, and changed, only by the decision rights record. It starts when the mission is accepted, the long-term strategy is accepted or a period ends. It reads the mission, long term strategy and venture goal records. It is held to the exit criteria of the phase and venture phase records. The strategy agent performs it. It writes the goal record."
export const e1_2_6_1: Element = {
  id: "1.2.6.1", level: 4, parent: E1_2_6,
  pcf_id: 19953,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Mission, words: "reaching the mission" }, {
    true_when: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
    due: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Mission }, { record: VentureGoal }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Goal, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: VentureGoal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ExitCriteriaOfThePhaseControl, source: E1_2_6 },
    { ref: VenturePhaseControl, source: E1_2_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to outline expected outcomes and guide employees ' efforts", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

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
