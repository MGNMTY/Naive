// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7_1_1, E7_1_2, E7_5_1, E7_7 } from "./handles.ts";
import { E13_8_2, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { EmployeeMeasureReadingsComputation } from "../../metamodel/owed-computations.ts";
import { EmployeeMeasureReadings } from "../../metamodel/owed-records.ts";
import { EmployeeMeasureRequest } from "../../metamodel/owed-requests.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { EmployeeMeasureAdded, PeriodEnded } from "../../metamodel/owed-triggers.ts";
import { ActivitySummary } from "../../../records/types/activity-summary.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { People } from "../../../records/types/people.record.ts";

// APQC PCF 8.0, element 10526, name: "Develop and manage employee measures"
// APQC PCF 8.0, element 10526, definition: "Creating and maintaining performance metrics for employees. Create and manage a strategic system of data and statistics to accurately gauge each employee's information. Consider productivity metrics, efficiency metrics, training metrics, etc."
export const e7_7_5: Element = {
  id: "7.7.5", level: 3, parent: E7_7,
  pcf_id: 10526,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E13_8_2,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E7_5_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
