import { E13, E13_1_4, E13_7 } from "../../handles.ts";
import { E7_3_2 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { Values } from "../../../../records/types/values.record.ts";

const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");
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
