// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1, E7_1_3, E7_2_1, E7_2_2, E7_2_3, E7_2_4, E7_3_1, E7_3_2, E7_3_3, E7_4_1, E7_4_4, E7_5_2, E7_5_3, E7_6_1, E7_6_2, E7_7_2 } from "./handles.ts";
import { E9_5_2 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { HrObjectiveRealizationComputation } from "../../metamodel/owed-computations.ts";
import { HrObjectiveRealization } from "../../metamodel/owed-records.ts";
import { SendHrUpdateRequest } from "../../metamodel/owed-requests.ts";
import { Founder, HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { GoalChanged, QuarterlyTeamReviewDue } from "../../metamodel/owed-triggers.ts";
import { ActivitySummary } from "../../../records/types/activity-summary.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10417, name: "Monitor and update HR strategies, plans, and policies"
// APQC PCF 8.0, element 10417, definition: "Supervising the HR and workforce strategy, plans, and policies in order to refurbish them whenever needed. Determine the performance of HR and workforce plans and policies by measuring the objective achievement rate and its contribution to the overall business strategy. Ensure that information about these plans and strategies is effectively communicated to various stakeholders. Incorporate any suggestions by these stakeholders when revising HR and workforce plans and policies."
export const e7_1_3: Element = {
  id: "7.1.3", level: 3, parent: E7_1,
  pcf_id: 10417,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: TeamPlan, type: "stored", place: "inside" },
    { record: HrObjectiveRealization, type: "computed", place: "inside", by: HrObjectiveRealizationComputation },
    { record: SendHrUpdateRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: QuarterlyTeamReviewDue },
    { kind: "event", ref: GoalChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_6_1,"kind":"control"},{"to":E7_2_3,"kind":"control"},{"to":E7_2_4,"kind":"control"},{"to":E7_3_2,"kind":"control"},{"to":E7_4_4,"kind":"control"},{"to":E7_5_2,"kind":"control"},{"to":E7_6_2,"kind":"control"},{"to":E7_7_2,"kind":"control"},{"to":E9_5_2,"kind":"control"},{"to":E7_2_1,"kind":"control"},{"to":E7_2_2,"kind":"control"},{"to":E7_3_1,"kind":"control"},{"to":E7_3_3,"kind":"control"},{"to":E7_4_1,"kind":"control"},{"to":E7_5_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10434, name: "Measure realization of HR objectives"
// APQC PCF 8.0, element 10434, definition: "Determining the accomplishment of HR and workforce goals and objectives. Evaluate the effectiveness of the HR function by estimating the present rate of achievement of the established objectives. Use metrics to determine if the objectives are being realized. Leverage measures such as turnover, training, return on human capital, costs of labor, and expenses per employee."
export const e7_1_3_1: Element = {
  id: "7.1.3.1", level: 4, parent: E7_1_3,
  pcf_id: 10434,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: HrObjectiveRealization, type: "computed", place: "inside", by: HrObjectiveRealizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: ActivitySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10435, name: "Measure contribution of HR to business strategy"
// APQC PCF 8.0, element 10435, definition: "Determining the role of the HR function in implementing the organizational strategy. Measure the correlation between the HR and workforce performance and the overall business strategy. Calculate the amount of contribution of the HR function to the overall business growth."
export const e7_1_3_2: Element = {
  id: "7.1.3.2", level: 4, parent: E7_1_3,
  pcf_id: 10435,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: HrObjectiveRealization, type: "computed", place: "inside", by: HrObjectiveRealizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HrObjectiveRealization, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10436, name: "Communicate HR plans and provide updates to stakeholders"
// APQC PCF 8.0, element 10436, definition: "Conveying the plans for HR function to stakeholders. Ensure that the HR plans and strategy are effectively communicated to the people who can affect or be affected by the organization's actions, objectives, and policies such as the creditors, shareholders, employees, and suppliers. Provide regular updates to these stakeholders to ensure effective communication."
export const e7_1_3_3: Element = {
  id: "7.1.3.3", level: 4, parent: E7_1_3,
  pcf_id: 10436,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SendHrUpdateRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: HrObjectiveRealization, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure effective communication", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10438, name: "Review and revise HR plans"
// APQC PCF 8.0, element 10438, definition: "Reassessing the strategies, plans, and policies of the HR function, with the objective of revising them. Revisit the schematic plans for the HR function. Taking stock of any suggestions or feedback from the stakeholders, revamp the blueprint of HR strategies and plans."
export const e7_1_3_4: Element = {
  id: "7.1.3.4", level: 4, parent: E7_1_3,
  pcf_id: 10438,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: HrObjectiveRealization, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
