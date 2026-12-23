// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_4, E13_7, E13_7_1 } from "./handles.ts";
import { E7_3_2 } from "../../human-capital/pcf/handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, MetricTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalAccepted = owed("goal-accepted", "trigger", "an event with no module yet", "a goal is accepted");
const MeasureRequested = owed("measure-requested", "trigger", "a request with no module yet", "any process group asks for a new measure");

// APQC PCF 8.0, element 21585, name: "Define and manage organizational performance strategy"
// APQC PCF 8.0, element 21585, definition: "Creating and implementing a strategy for managing organizational performance. The strategy should include approaches for measuring, tracking, streamlining, and improving internal performance. It encompasses a blueprint for the tactical measurement of internal processes and work force improvement, in alignment with Employee Metrics Developed and Managed [10526]."
// Ours, printed from the slots below, name: "Set the strategy for measuring how the business does"
// Ours, printed from the slots below, definition: "Set the strategy for measuring how the business does, so that the separate choices about measuring how the business does pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by nothing, because nothing written names what makes the business hard to measure. The approach chosen is stated by the metric record. What it chooses not to do is stated by nothing, because nothing written says what the business chose not to measure. Why it should work is stated by the goal record and the strategic initiative record. Whether it works is seen from the metric reading record. It is settled, and changed, only by the decision rights record. It starts when a goal is accepted or any process group asks for a new measure. It reads the metric, goal, venture goal, strategic initiative and process records. It is held to the values record. The capabilities agent performs it. It writes the metric record."
export const e13_7_1: Element = {
  id: "13.7.1", level: 3, parent: E13_7,
  pcf_id: 21585,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Metric, words: "measuring how the business does" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "nothing written names what makes the business hard to measure" }, TEMPLATE_DRAFT),
    approach: proposed({ record: Metric }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "nothing written says what the business chose not to measure" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    progress: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: Goal, place: "inside" },
    { record: VentureGoal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Process, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: Values, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoalAccepted },
    { kind: "request", ref: MeasureRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E7_3_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11075, name: "Define enterprise measurement models"
// APQC PCF 8.0, element 11075, definition: "Developing a model for the organization’s management systems. Develop a high- level measurement system to track performance across the enterprise or in specific functions or business units. Determine which processes to measure, which measures to use, how often to measure, and measurement targets. Review strategic decisions about how to best measure an organization."
// Ours, printed from the slots below, name: "Define each metric of the business and each of its functions"
// Ours, printed from the slots below, definition: "Define each metric of the business and each of its functions, so that how the business and each of its functions is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a goal is accepted or any process group asks for a new measure. It reads the goal, venture goal, strategic initiative and process records. It is held to the values record. The capabilities agent performs it. It writes the metric record."
export const e13_7_1_1: Element = {
  id: "13.7.1.1", level: 4, parent: E13_7_1,
  pcf_id: 11075,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "the business and each of its functions" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: VentureGoal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Values, source: E13_7_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to track performance across the enterprise or in specific functions or business units", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21586, name: "Maintain enterprise measurement models"
// APQC PCF 8.0, element 21586, definition: "Reviewing, evaluating, and updating enterprise measurement models. Align measurement models to current and future goals and performance targets and make adjustments to support visibility and reporting needs across the organization."
// Ours, printed from the slots below, name: "Make each change to a metric already in use"
// Ours, printed from the slots below, definition: "Make each change to a metric already in use, so that a metric already in use is altered on purpose, and what depended on the old way still works. What is altered is stated by the metric record. Why it is made is stated by the goal record and the metric reading record. Whom and what it touches is stated by the goal record and the metric record. What could go wrong is stated by nothing, because no risk is written down for changing a metric. How it is undone is stated by the metric record. It is approved only by the decision rights record. That it took hold is shown by the metric reading record. It starts when a goal is accepted or any process group asks for a new measure. It reads the metric, goal and venture goal records. It is held to the values record. The capabilities agent performs it. It writes the metric record."
export const e13_7_1_2: Element = {
  id: "13.7.1.2", level: 4, parent: E13_7_1,
  pcf_id: 21586,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Metric, words: "a metric already in use" }, {
    from_to: proposed({ record: Metric }, TEMPLATE_DRAFT),
    reason: proposed([{ record: Goal }, { record: MetricReading }], TEMPLATE_DRAFT),
    touches: proposed([{ record: Goal }, { record: Metric }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no risk is written down for changing a metric" }, TEMPLATE_DRAFT),
    back: proposed({ record: Metric }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: Goal, place: "inside" },
    { record: VentureGoal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support visibility", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
