// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7_1_1, E7_1_2, E7_5_1, E7_7, E7_7_5 } from "./handles.ts";
import { E13_8_2, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { MetricTemplate } from "../../metamodel/head-nouns.ts";
import { ActivitySummary } from "../../../records/types/activity-summary.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EmployeeMeasureReadingsComputation = owed("employee-measure-readings", "computation", "a computation with no module yet");
const EmployeeMeasureReadings = owed("employee-measure-readings", "record-type", "a derived record type with no module yet");
const EmployeeMeasureRequest = owed("employee-measure", "request", "a request kind with no module yet", "employee measure");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const EmployeeMeasureAdded = owed("employee-measure-added", "trigger", "an event with no module yet", "a measure of the workforce is added");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");

// APQC PCF 8.0, element 10526, name: "Develop and manage employee measures"
// APQC PCF 8.0, element 10526, definition: "Creating and maintaining performance metrics for employees. Create and manage a strategic system of data and statistics to accurately gauge each employee's information. Consider productivity metrics, efficiency metrics, training metrics, etc."
// Ours, printed from the slots below, name: "Develop and keep up each metric of the workforce"
// Ours, printed from the slots below, definition: "Develop and keep up each metric of the workforce, so that how the workforce is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record and an employee measure request that process 7.7.5 raises. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is employee measure readings, which process 7.7.5 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a measure of the workforce is added or a period ends. It reads the metric, people, goal and activity summary records. The human capital agent performs it. It raises an employee measure request. It computes employee measure readings."
export const e7_7_5: Element = {
  id: "7.7.5", level: 3, parent: E7_7,
  pcf_id: 10526,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("develop and keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "the workforce" }, {
    question: proposed([{ record: Metric }, { request: EmployeeMeasureRequest, raised_by: E7_7_5 }], TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: EmployeeMeasureReadingsComputation, from: E7_7_5 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: EmployeeMeasureReadings, type: "computed", place: "inside", by: EmployeeMeasureReadingsComputation },
    { record: EmployeeMeasureRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: People, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ActivitySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: EmployeeMeasureAdded },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E7_5_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
