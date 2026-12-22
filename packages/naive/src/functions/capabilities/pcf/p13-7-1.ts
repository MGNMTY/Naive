// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_1_4, E13_7, E13_7_1 } from "./handles.ts";
import { E7_3_2 } from "../../human-capital/pcf/handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { VentureGoal } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { GoalAccepted, MeasureRequested } from "../../metamodel/owed-triggers.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { Values } from "../../../records/types/values.record.ts";

// APQC PCF 8.0, element 21585, name: "Define and manage organizational performance strategy"
// APQC PCF 8.0, element 21585, definition: "Creating and implementing a strategy for managing organizational performance. The strategy should include approaches for measuring, tracking, streamlining, and improving internal performance. It encompasses a blueprint for the tactical measurement of internal processes and work force improvement, in alignment with Employee Metrics Developed and Managed [10526]."
export const e13_7_1: Element = {
  id: "13.7.1", level: 3, parent: E13_7,
  pcf_id: 21585,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E7_3_2,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11075, name: "Define enterprise measurement models"
// APQC PCF 8.0, element 11075, definition: "Developing a model for the organization’s management systems. Develop a high- level measurement system to track performance across the enterprise or in specific functions or business units. Determine which processes to measure, which measures to use, how often to measure, and measurement targets. Review strategic decisions about how to best measure an organization."
export const e13_7_1_1: Element = {
  id: "13.7.1.1", level: 4, parent: E13_7_1,
  pcf_id: 11075,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to track performance across the enterprise or in specific functions or business units", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21586, name: "Maintain enterprise measurement models"
// APQC PCF 8.0, element 21586, definition: "Reviewing, evaluating, and updating enterprise measurement models. Align measurement models to current and future goals and performance targets and make adjustments to support visibility and reporting needs across the organization."
export const e13_7_1_2: Element = {
  id: "13.7.1.2", level: 4, parent: E13_7_1,
  pcf_id: 21586,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: Goal, place: "inside" },
    { record: VentureGoal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support visibility", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
