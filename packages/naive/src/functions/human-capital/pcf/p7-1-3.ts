// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1, E7_1_1_5, E7_1_3, E7_1_3_1, E7_1_3_2, E7_1_3_3, E7_2_1, E7_2_2, E7_2_3, E7_2_4, E7_3_1, E7_3_2, E7_3_3, E7_4_1, E7_4_4, E7_5_2, E7_5_3, E7_6_1, E7_6_2, E7_7_2 } from "./handles.ts";
import { E9_5_2 } from "../../finance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, MetricTemplate, PerformanceTemplate, PlanTemplate } from "../../metamodel/head-nouns.ts";
import { ActivitySummary } from "../../../records/types/activity-summary.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const HrCostComputation = owed("hr-cost", "computation", "a computation with no module yet");
const HrObjectiveRealizationComputation = owed("hr-objective-realization", "computation", "a computation with no module yet");
const HrObjectiveRealization = owed("hr-objective-realization", "record-type", "a derived record type with no module yet");
const SendHrUpdateRequest = owed("send-hr-update", "request", "a request kind with no module yet", "send HR update");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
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

// APQC PCF 8.0, element 10434, name: "Measure realization of HR objectives"
// APQC PCF 8.0, element 10434, definition: "Determining the accomplishment of HR and workforce goals and objectives. Evaluate the effectiveness of the HR function by estimating the present rate of achievement of the established objectives. Use metrics to determine if the objectives are being realized. Leverage measures such as turnover, training, return on human capital, costs of labor, and expenses per employee."
// Ours, printed from the slots below, name: "Work out each metric of progress on the HR objectives"
// Ours, printed from the slots below, definition: "Work out each metric of progress on the HR objectives, so that how progress on the HR objectives is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the team plan record. What is measured is stated by the people record and the team plan record. It is worked out by hr objective realization, which activity 7.1.3.1 computes. The latest reading is hr objective realization, which activity 7.1.3.1 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the team plan record. Who answers for it is stated by nothing, because no record says who answers for the readings of the HR objectives. It starts when the quarterly team review falls due or a goal changes. It reads the team plan, people and activity summary records. It is held to the decision rights record. The human capital agent performs it. It computes hr objective realization."
export const e7_1_3_1: Element = {
  id: "7.1.3.1", level: 4, parent: E7_1_3,
  pcf_id: 10434,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: TeamPlan, words: "progress on the HR objectives" }, {
    question: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    measured: proposed([{ record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who answers for the readings of the HR objectives" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrObjectiveRealization, type: "computed", place: "inside", by: HrObjectiveRealizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: ActivitySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10435, name: "Measure contribution of HR to business strategy"
// APQC PCF 8.0, element 10435, definition: "Determining the role of the HR function in implementing the organizational strategy. Measure the correlation between the HR and workforce performance and the overall business strategy. Calculate the amount of contribution of the HR function to the overall business growth."
// Ours, printed from the slots below, name: "Work out each metric of HR work's part in reaching the business's goals"
// Ours, printed from the slots below, definition: "Work out each metric of HR work's part in reaching the business's goals, so that how HR work's part in reaching the business's goals is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the goal record. What is measured is stated by hr objective realization, which activity 7.1.3.1 computes and the money summary record. It is worked out by hr objective realization, which activity 7.1.3.2 computes. The latest reading is hr objective realization, which activity 7.1.3.2 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the goal record. Who answers for it is stated by the goal record. It starts when the quarterly team review falls due or a goal changes. It reads the hr objective realization, goal, activity summary and money summary records. It is held to the decision rights record. The human capital agent performs it. It computes hr objective realization."
export const e7_1_3_2: Element = {
  id: "7.1.3.2", level: 4, parent: E7_1_3,
  pcf_id: 10435,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Goal, words: "HR work's part in reaching the business's goals" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    measured: proposed([{ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, { record: MoneySummary }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_2 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: HrObjectiveRealization, type: "computed", place: "inside", by: HrObjectiveRealizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: HrObjectiveRealization, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ActivitySummary, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10436, name: "Communicate HR plans and provide updates to stakeholders"
// APQC PCF 8.0, element 10436, definition: "Conveying the plans for HR function to stakeholders. Ensure that the HR plans and strategy are effectively communicated to the people who can affect or be affected by the organization's actions, objectives, and policies such as the creditors, shareholders, employees, and suppliers. Provide regular updates to these stakeholders to ensure effective communication."
// Ours, printed from the slots below, name: "Send the communication about progress on the HR plans"
// Ours, printed from the slots below, definition: "Send the communication about progress on the HR plans, so that the people progress on the HR plans matters to know what they need to know, in time to use it. Whom it is for is stated by nothing, because no record lists who must hear about the HR plans. What it says is stated by the team plan record and hr objective realization, which activity 7.1.3.1 computes. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by a request to send HR update that activity 7.1.3.3 raises. What it changed is seen from nothing, because no reading says whether those told about the HR plans understood them. It goes out only once approved by the publication policy record. It starts when the hr objective realization record is written. It reads the team plan and hr objective realization records. It is held to the decision rights record. The founder performs it. It raises a request to send HR update."
export const e7_1_3_3: Element = {
  id: "7.1.3.3", level: 4, parent: E7_1_3,
  pcf_id: 10436,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: TeamPlan, words: "progress on the HR plans" }, {
    audience: proposed({ none: "no record lists who must hear about the HR plans" }, TEMPLATE_DRAFT),
    message: proposed([{ record: TeamPlan }, { computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ request: SendHrUpdateRequest, raised_by: E7_1_3_3 }, TEMPLATE_DRAFT),
    effect: proposed({ none: "no reading says whether those told about the HR plans understood them" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SendHrUpdateRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: HrObjectiveRealization, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure effective communication", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10438, name: "Review and revise HR plans"
// APQC PCF 8.0, element 10438, definition: "Reassessing the strategies, plans, and policies of the HR function, with the objective of revising them. Revisit the schematic plans for the HR function. Taking stock of any suggestions or feedback from the stakeholders, revamp the blueprint of HR strategies and plans."
// Ours, printed from the slots below, name: "Review and revise the plan for managing the business's people"
// Ours, printed from the slots below, definition: "Review and revise the plan for managing the business's people, so that those who work on managing the business's people reach one result by a date, and each knows their part. The result it is meant to reach is stated by the goal record. The work that gets there is stated by the team plan record. Who does each part is stated by the team plan record. By when each part is done is stated by the team plan record. The money and hours it may use are stated by hr cost, which activity 7.1.1.5 computes. What it takes for granted is stated by nothing, because no record says what the HR plan takes for granted. Whether it is on course is seen from hr objective realization, which activity 7.1.3.1 computes. It is approved only by the decision rights record. It starts when the hr objective realization record is written. It reads the team plan, hr objective realization, goal and people records. It is held to the decision rights record. The human capital agent performs it. It writes the team plan record."
export const e7_1_3_4: Element = {
  id: "7.1.3.4", level: 4, parent: E7_1_3,
  pcf_id: 10438,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("review and revise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "managing the business's people" }, {
    result: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ computed: HrCostComputation, from: E7_1_1_5 }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what the HR plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: HrObjectiveRealizationComputation, from: E7_1_3_1 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
