import { BUSINESS } from "../../../../core/element-id.ts";
import { E9_5_2 } from "../../../finance/handles.ts";
import { E7_1, E7_1_3_1, E7_2_1, E7_2_2, E7_2_3, E7_2_4, E7_3_1, E7_3_2, E7_3_3, E7_4_1, E7_4_4, E7_5_2, E7_5_3, E7_6_1, E7_6_2, E7_7_2 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { GoalChanged, HrObjectiveRealization, HrObjectiveRealizationComputation, HumanCapitalAgent, SendHrUpdateRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { ActivitySummary } from "../../../../records/types/activity-summary.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const QuarterlyTeamReviewDue = owed("quarterly-team-review-due", "trigger", "a schedule with no module yet", "the quarterly team review falls due");

// APQC PCF 8.0, element 10417, name: "Monitor and update HR strategies, plans, and policies"
// APQC PCF 8.0, element 10417, definition: "Supervising the HR and workforce strategy, plans, and policies in order to refurbish them whenever needed. Determine the performance of HR and workforce plans and policies by measuring the objective achievement rate and its contribution to the overall business strategy. Ensure that information about these plans and strategies is effectively communicated to various stakeholders. Incorporate any suggestions by these stakeholders when revising HR and workforce plans and policies."
// Ours, printed from the slots below, name: "Monitor and update the performance of the way the business manages its people"
// Ours, printed from the slots below, definition: "Monitor and update the performance of the way the business manages its people, so that where the way the business manages its people falls short is seen while there is still time to act. What was expected is stated by the team plan record and the goal record. What happened is stated by the people record and the money summary record. How far apart the two are is hr objective realization, which activity 7.1.3.1 computes. Why they differ is stated by nothing, because no record says why an HR plan fell short. What is done about it is stated by the team plan record. It starts when the quarterly team review falls due or a goal changes. It reads the team plan, goal, people, activity summary and money summary records. It is held to the decision rights record. The human capital agent performs it. It writes the team plan record. It raises a request to send HR update. It computes hr objective realization."
export const e7_1_3: Element = {
  id: "7.1.3", level: 3, parent: E7_1,
  pcf_id: 10417,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("monitor and update", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: TeamPlan, words: "the way the business manages its people" }, {
    expected: proposed([{ record: TeamPlan }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed([{ record: People }, { record: MoneySummary }], TEMPLATE_DRAFT),
    gap: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why an HR plan fell short" }, TEMPLATE_DRAFT),
    answer: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E7_6_1,"kind":"control"},{"to":E7_2_3,"kind":"control"},{"to":E7_2_4,"kind":"control"},{"to":E7_3_2,"kind":"control"},{"to":E7_4_4,"kind":"control"},{"to":E7_5_2,"kind":"control"},{"to":E7_6_2,"kind":"control"},{"to":E7_7_2,"kind":"control"},{"to":E9_5_2,"kind":"control"},{"to":E7_2_1,"kind":"control"},{"to":E7_2_2,"kind":"control"},{"to":E7_3_1,"kind":"control"},{"to":E7_3_3,"kind":"control"},{"to":E7_4_1,"kind":"control"},{"to":E7_5_3,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
