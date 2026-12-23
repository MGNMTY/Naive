// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13_1_5, E13_3_2, E13_4_1, E13_4_4, E13_7, E13_7_1, E13_7_3, E13_7_3_5, E13_7_3_8, E13_8_10, E13_8_11 } from "./handles.ts";
import { E8_2_5 } from "../../it/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_1, E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { E4_1_1, E4_1_8 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { InformationTemplate, MetricTemplate, PerformanceTemplate, PlanTemplate, ReportTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { StrategicInitiative } from "../../../records/types/strategic-initiative.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PerformanceTrendsComputation = owed("performance-trends", "computation", "a computation with no module yet");
const PerformanceReportDocument = owed("performance-report", "document-kind", "a document kind with no module yet", "performance report");
const PerformanceTrends = owed("performance-trends", "record-type", "a derived record type with no module yet");
const ImprovementRequest = owed("improvement", "request", "a request kind with no module yet", "improvement");
const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MeasureReadingDue = owed("measure-reading-due", "trigger", "a schedule with no module yet", "a measure's frequency comes due");

// APQC PCF 8.0, element 20147, name: "Evaluate performance"
// APQC PCF 8.0, element 20147, definition: "Assessing process data, measures, and trends in an effort to evaluate process performance and identify possible improvements."
// Ours, printed from the slots below, name: "Evaluate the performance of each process and goal"
// Ours, printed from the slots below, definition: "Evaluate the performance of each process and goal, so that where each process and goal falls short is seen while there is still time to act. What was expected is stated by the metric record and the goal record. What happened is stated by the metric reading record. How far apart the two are is performance trends, which activity 13.7.3.5 computes. Why they differ is stated by the performance report record. What is done about it is stated by an improvement request that activity 13.7.3.8 raises. It starts when a measure's frequency comes due. It reads the metric, goal, money summary and strategic initiative records. The capabilities agent performs it. It writes the metric reading and metric records. It raises an improvement request. It computes performance trends. It compiles performance report."
export const e13_7_3: Element = {
  id: "13.7.3", level: 3, parent: E13_7,
  pcf_id: 20147,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "each process and goal" }, {
    expected: proposed([{ record: Metric }, { record: Goal }], TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: PerformanceTrendsComputation, from: E13_7_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed({ request: ImprovementRequest, raised_by: E13_7_3_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: PerformanceTrends, type: "computed", place: "inside", by: PerformanceTrendsComputation },
    { record: PerformanceReportDocument, type: "compiled", place: "inside" },
    { record: ImprovementRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: MeasureReadingDue }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_7,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E4_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E5_1_1,"kind":"input"},{"to":E8_2_5,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_7_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 10270, name: "Establish performance indicators (measures)"
// APQC PCF 8.0, element 10270, definition: "Designing key measures that analyze and interpret how effectively the business is achieving its objectives."
// Ours, printed from the slots below, name: "Set each metric of progress towards each goal"
// Ours, printed from the slots below, definition: "Set each metric of progress towards each goal, so that how progress towards each goal is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a measure's frequency comes due. It reads the metric, goal and strategic initiative records. The capabilities agent performs it. It writes the metric record."
export const e13_7_3_1: Element = {
  id: "13.7.3.1", level: 4, parent: E13_7_3,
  pcf_id: 10270,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Metric, words: "progress towards each goal" }, {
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
    { record: Metric, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10271, name: "Establish monitoring frequency"
// APQC PCF 8.0, element 10271, definition: "Deciding on the appropriate amount of supervisions that are needed to effectively assess the performance of business plans."
// Ours, printed from the slots below, name: "Set the schedule for taking each reading"
// Ours, printed from the slots below, definition: "Set the schedule for taking each reading, so that everyone and everything taking each reading needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the metric record. When each item starts and ends is stated by the metric record. Who and what each item needs is stated by the metric record. What must come before what is stated by nothing, because a reading does not wait for another one. What gives way when two collide is stated by nothing, because readings do not compete for the same time. An item is moved only by the decision rights record. It starts when a measure's frequency comes due. It reads the metric record. The capabilities agent performs it. It writes the metric record."
export const e13_7_3_2: Element = {
  id: "13.7.3.2", level: 4, parent: E13_7_3,
  pcf_id: 10271,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Metric, words: "taking each reading" }, {
    items: proposed({ record: Metric }, TEMPLATE_DRAFT),
    times: proposed({ record: Metric }, TEMPLATE_DRAFT),
    uses: proposed({ record: Metric }, TEMPLATE_DRAFT),
    order: proposed({ none: "a reading does not wait for another one" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "readings do not compete for the same time" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Metric, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20148, name: "Collect performance data"
// APQC PCF 8.0, element 20148, definition: "Consolidating acquired metrics and trends. Provide data that can be benchmarked against historical data."
// Ours, printed from the slots below, name: "Collect the information about how the business has done"
// Ours, printed from the slots below, definition: "Collect the information about how the business has done, so that anyone who may see it can rely on what is on record about how the business has done. What it says is stated by the metric reading record. Where it comes from is stated by the metric record and the money summary record. What it is used for is stated by the metric record. That it is right is shown by the metric reading record. Who may see and change it is stated by nothing, because nothing written says who may see a reading. How long it is kept is stated by nothing, because a reading is kept for good and carries no end date. It starts when the metric record is written. It reads the metric and money summary records. The capabilities agent performs it. It writes the metric reading record."
export const e13_7_3_3: Element = {
  id: "13.7.3.3", level: 4, parent: E13_7_3,
  pcf_id: 20148,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: MetricReading, words: "how the business has done" }, {
    holds: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    source: proposed([{ record: Metric }, { record: MoneySummary }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Metric }, TEMPLATE_DRAFT),
    correct: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    access: proposed({ none: "nothing written says who may see a reading" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a reading is kept for good and carries no end date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MetricReading, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10272, name: "Calculate performance measures"
// APQC PCF 8.0, element 10272, definition: "Measuring the performance of process planning. Quantify the performance, record results of the performance tests, and report them to the appropriate authority."
// Ours, printed from the slots below, name: "Calculate each metric of the period that has just ended"
// Ours, printed from the slots below, definition: "Calculate each metric of the period that has just ended, so that how the period that has just ended is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record says which reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the metric record is written. It reads the metric and money summary records. The capabilities agent performs it. It writes the metric reading record."
export const e13_7_3_4: Element = {
  id: "13.7.3.4", level: 4, parent: E13_7_3,
  pcf_id: 10272,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: MetricReading, words: "the period that has just ended" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Metric }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record says which reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MetricReading, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10273, name: "Identify performance trends"
// APQC PCF 8.0, element 10273, definition: "Recognizing the trends in performance. Carefully and strategically assess the results in order to effectively spot the trends."
// Ours, printed from the slots below, name: "Find the information about which way each figure is moving"
// Ours, printed from the slots below, definition: "Find the information about which way each figure is moving, so that anyone who may see it can rely on what is on record about which way each figure is moving. What it says is stated by performance trends, which activity 13.7.3.5 computes. Where it comes from is stated by the metric reading record. What it is used for is stated by the performance report record. That it is right is shown by the metric reading record. Who may see and change it is stated by nothing, because nothing written says who may see a trend. How long it is kept is stated by nothing, because a trend is worked out again on each reading and never stored. It starts when the metric reading record is written. It reads the metric reading record. The capabilities agent performs it. It computes performance trends."
export const e13_7_3_5: Element = {
  id: "13.7.3.5", level: 4, parent: E13_7_3,
  pcf_id: 10273,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: MetricReading, words: "which way each figure is moving" }, {
    holds: proposed({ computed: PerformanceTrendsComputation, from: E13_7_3_5 }, TEMPLATE_DRAFT),
    source: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    used_for: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    correct: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    access: proposed({ none: "nothing written says who may see a trend" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a trend is worked out again on each reading and never stored" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PerformanceTrends, type: "computed", place: "inside", by: PerformanceTrendsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: MetricReading, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("effectively spot the trends", DEFINITION_CUE, 0.71, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10274, name: "Analyze performance"
// APQC PCF 8.0, element 10274, definition: "Evaluating the gaps between achieved and benchmarked performance. Analyze how performance differs from the optimal or expected performance."
// Ours, printed from the slots below, name: "Analyze the performance of work that missed its target"
// Ours, printed from the slots below, definition: "Analyze the performance of work that missed its target, so that where work that missed its target falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is performance trends, which activity 13.7.3.5 computes. Why they differ is stated by the performance report record. What is done about it is stated by an improvement request that activity 13.7.3.8 raises. It starts when the metric record is written, the metric reading record is written or the performance trends record is written. It reads the metric, metric reading and performance trends records. The capabilities agent performs it. It compiles performance report."
export const e13_7_3_6: Element = {
  id: "13.7.3.6", level: 4, parent: E13_7_3,
  pcf_id: 10274,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "work that missed its target" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: PerformanceTrendsComputation, from: E13_7_3_5 }, TEMPLATE_DRAFT),
    causes: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed({ request: ImprovementRequest, raised_by: E13_7_3_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PerformanceTrends, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10275, name: "Prepare performance reports"
// APQC PCF 8.0, element 10275, definition: "Creating reports that systematically record and represent the performance planning. Construct a detailed report specifying the performance, and include indicators such as the performance gaps, performance trends, and analysis."
// Ours, printed from the slots below, name: "Write the report on the period's performance"
// Ours, printed from the slots below, definition: "Write the report on the period's performance, so that its readers know how the period's performance stands, and can trust the figures without asking again. Who reads it is stated by nothing, because nothing written says who reads this report. What they decide with it is stated by the goal record and an improvement request that activity 13.7.3.8 raises. The period it covers is stated by the metric reading record. What it says is stated by the performance report record. Its figures come from the metric reading record, performance trends, which activity 13.7.3.5 computes and the goal record. When it is due is stated by the metric record. Who stands behind it is stated by the decision rights record. It starts when the metric reading record is written or the performance trends record is written. It reads the goal, metric reading and performance trends records. The capabilities agent performs it. It compiles performance report."
export const e13_7_3_7: Element = {
  id: "13.7.3.7", level: 4, parent: E13_7_3,
  pcf_id: 10275,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Metric, words: "the period's performance" }, {
    readers: proposed({ none: "nothing written says who reads this report" }, TEMPLATE_DRAFT),
    decides: proposed([{ record: Goal }, { request: ImprovementRequest, raised_by: E13_7_3_8 }], TEMPLATE_DRAFT),
    period: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    content: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MetricReading }, { computed: PerformanceTrendsComputation, from: E13_7_3_5 }, { record: Goal }], TEMPLATE_DRAFT),
    due: proposed({ record: Metric }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PerformanceReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PerformanceTrends, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10276, name: "Develop performance improvement plan"
// APQC PCF 8.0, element 10276, definition: "Using performance indicators to report, analyze, and create a detailed performance improvement plan to bridge the performance gaps."
// Ours, printed from the slots below, name: "Draw up the plan for closing each gap in performance"
// Ours, printed from the slots below, definition: "Draw up the plan for closing each gap in performance, so that those who work on closing each gap in performance reach one result by a date, and each knows their part. The result it is meant to reach is stated by the metric record. The work that gets there is stated by an improvement request that activity 13.7.3.8 raises. Who does each part is stated by the metric record. By when each part is done is stated by nothing, because the request carries no dates until the work becomes a project. The money and hours it may use are stated by nothing, because the request carries no cost until the work becomes a project. What it takes for granted is stated by nothing, because the request does not say what it takes for granted. Whether it is on course is seen from the metric reading record. It is approved only by the decision rights record. It starts when the metric record is written, the metric reading record is written or the performance report record is written. It reads the metric, metric reading and performance report records. The capabilities agent performs it. It raises an improvement request."
export const e13_7_3_8: Element = {
  id: "13.7.3.8", level: 4, parent: E13_7_3,
  pcf_id: 10276,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Request, words: "closing each gap in performance" }, {
    result: proposed({ record: Metric }, TEMPLATE_DRAFT),
    work: proposed({ request: ImprovementRequest, raised_by: E13_7_3_8 }, TEMPLATE_DRAFT),
    who: proposed({ record: Metric }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the request carries no dates until the work becomes a project" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the request carries no cost until the work becomes a project" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "the request does not say what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ImprovementRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PerformanceReportDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
