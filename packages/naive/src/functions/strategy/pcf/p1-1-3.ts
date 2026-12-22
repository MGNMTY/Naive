// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1, E1_1_3, E1_1_3_1, E1_1_3_2, E1_1_3_3, E1_1_3_6, E1_1_5, E1_2_2, E1_2_3, E1_2_5, E1_2_6, E1_2_7, E1_3_1, E1_3_3 } from "./handles.ts";
import { E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_2_2 } from "../../service-delivery/pcf/handles.ts";
import { E7_1_1 } from "../../human-capital/pcf/handles.ts";
import { E8_2_4, E8_7_6 } from "../../it/pcf/handles.ts";
import { E11_4_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E13_4_1, E13_5_1, E13_7_3_4, E13_7_3_5 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS, VIEW_DRAFT, VIEW_AND_PROGRAM, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../metamodel/sources.ts";
import { BusinessEnvironment, CompetenceTemplate, MetricTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { FreshnessProfiles } from "../../../records/types/freshness-profiles.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { fromParent } from "./p1-1.ts";

// The things this process names that have no module of their own yet: each is owed, with its kind and the reason.
const ReadRecordChanged = owed("read-record-changed", "trigger", "an event with no module yet", "Finance or IT changes a record this process reads");
const PerformanceTrends = owed("performance-trends", "computation", "the Capabilities view names it as computed by 13.7.3; a computation with no module yet");
const OperationsHealth = owed("operations-health", "computation", "the IT view names it as computed by 8.7.6; a computation with no module yet");
const MetricCalculation = owed("metric-calculation", "computation", "each metric states its own function in words, and no computation module holds one yet", "the calculation the metric states");
const ProcessBaseline = owed("process-baseline", "record-type", "the Strategy view has 1.1.3.3 write process baselines; no record type says which reading of a metric is its baseline");

// The part of the business each environment below is about. APQC's characteristics, operations, systems and financial
// health are parts of the internal environment and not nouns of their own (EE-495), so each is a subject.
const TheBusinessItself = { of: BUSINESS, words: "the business itself" };
const TheOrganization = { of: BUSINESS, words: "the organization of the business" };
const TheOperations = { of: BUSINESS, words: "the operations of the business" };
const TheSystems = { of: BUSINESS, words: "the systems and technology of the business" };
const TheFinances = { of: BUSINESS, words: "the finances of the business" };

// APQC PCF 8.0, element 10019, name: "Assess the internal environment"
// APQC PCF 8.0, element 10019, definition: "Undertaking a review of the organization's in-house skills and resources in order to create a big-picture understanding of internal capacities. Assess the organization's capabilities in order to advance the advantageous and weed out the detrimental aspects. Identify synergic associations within the backdrop of the forces and players active in the market, and take into account all externalities."
// Ours, printed from the slots below, name: "Assess the business environment in the business itself"
// Ours, printed from the slots below, definition: "Assess the business environment in the business itself, so that the business sees what in the business itself can help or hinder its objectives, early enough to act on it. The conditions now are stated by the team plan record, the product record, the connection record and the money summary record. Which way each condition moves is stated by the team plan record, the forecast record and performance trends, which activity 13.7.3.5 computes. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the swot record that activity 1.1.3.6 writes. What the business does about it is stated by the constraints record that process 1.1.3 writes. When it is read again is stated by the freshness profiles record. It starts when the intake of a new business is finished or Finance or IT changes a record this process reads. It reads the goal, budget, money summary, connection, team plan and product records. It is held to the venture phase record. The strategy lead performs it. It writes the constraints and swot records."
export const e1_1_3: Element = {
  id: "1.1.3", level: 3, parent: E1_1,
  pcf_id: 10019,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheBusinessItself, {
    // The roles filled and open, what each product is and where it stands, whether each connection works, and the cash.
    conditions: [{ record: TeamPlan }, { record: Product }, { record: Connection }, { record: MoneySummary }],
    // The roles planned by phase, the cash expected by period, and the trend of each metric.
    direction: [{ record: TeamPlan }, { record: Forecast }, { computed: PerformanceTrends, from: E13_7_3_5 }],
    // A strength is something to build on and a weakness holds the business back; each names the records that show it.
    effect: { record: Swot, writer: E1_1_3_6 },
    evidence: { record: Swot, writer: E1_1_3_6 },
    // What the business will not do because of how it is today, each limit with its reason.
    answer: { record: Constraints, writer: E1_1_3 },
    // How long each record type stays fresh before it must be checked again.
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Constraints, type: "stored", place: "inside" },
    { record: Swot, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Connection, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: fromParent.VenturePhase, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyLead, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: fromParent.IntakeFinished }, { kind: "event", ref: ReadRecordChanged }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("advance the advantageous", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: proposed([{"to":E1_1_5,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E1_2_3,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E1_2_6,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E7_1_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E8_2_4,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_5_1,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 10030, name: "Analyze organizational characteristics"
// APQC PCF 8.0, element 10030, definition: "Identifying and examining key attributes that differentiate the organization in the market and those that underscore the core of its operations. Consider how the organization functions. Reflect over tangible and intangible aspects in order to spot critical correlations and the interplay between these attributes. Have senior executives conduct the analysis, with input from management and operational personnel."
// Ours, printed from the slots below, name: "Analyze the business environment in the organization of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the organization of the business, so that the business sees what in the organization of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the team plan record and the org unit record. Which way each condition moves is stated by the team plan record. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the people record. What the business does about it is stated by the constraints record that activity 1.1.3.1 writes. When it is read again is stated by the freshness profiles record. It reads the team plan, goal and constraints records. It writes the constraints record."
export const e1_1_3_1: Element = {
  id: "1.1.3.1", level: 4, parent: E1_1_3,
  pcf_id: 10030,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheOrganization, {
    // Which roles are filled or open and what each may decide; which units there are, who heads each and who holds each seat.
    conditions: [{ record: TeamPlan }, { record: OrgUnit }],
    // Which roles are open or planned, and the phase each is needed by.
    direction: { record: TeamPlan },
    effect: { record: Swot, writer: E1_1_3_6 },
    // Who is in the business, in which role and for how many hours a week.
    evidence: { record: People },
    answer: { record: Constraints, writer: E1_1_3_1 },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("the business sees what in the organization of the business can help or hinder its objectives, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19948, name: "Analyze internal operations"
// APQC PCF 8.0, element 19948, definition: "Identify key elements of operations and measure effectiveness of these elements within internal operations."
// Ours, printed from the slots below, name: "Analyze the business environment in the operations of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the operations of the business, so that the business sees what in the operations of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the product record and the process record. Which way each condition moves is stated by performance trends, which activity 13.7.3.5 computes. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the metric reading record. What the business does about it is stated by the constraints record that activity 1.1.3.2 writes. When it is read again is stated by the freshness profiles record. It reads the product, budget, goal and constraints records. It writes the constraints record."
export const e1_1_3_2: Element = {
  id: "1.1.3.2", level: 4, parent: E1_1_3,
  pcf_id: 19948,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheOperations, {
    // What the business makes and where each product stands; each recurring process, its owner, its steps and how it runs.
    conditions: [{ record: Product }, { record: Process }],
    direction: { computed: PerformanceTrends, from: E13_7_3_5 },
    effect: { record: Swot, writer: E1_1_3_6 },
    // The figure read, the count behind it and where it came from.
    evidence: { record: MetricReading },
    answer: { record: Constraints, writer: E1_1_3_2 },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("the business sees what in the operations of the business can help or hinder its objectives, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10031, name: "Create baselines for current processes"
// APQC PCF 8.0, element 10031, definition: "Establishing baselines that provide standards for assessing performance levels and allow for a relational benchmarking of current processes. Undertake a survey of archival performance records, conducted in conjunction by the management and the operations personnel. Take into account the organization's internal objectives, particularly for process improvement and enhancement. Understand industry best practices."
// Ours, printed from the slots below, name: "Create each metric of each current process"
// Ours, printed from the slots below, definition: "Create each metric of each current process, so that how each current process is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record. It is worked out by the calculation the metric states, which activity 13.7.3.4 computes. The latest reading is the metric reading record. Later readings are compared with the process baseline record that activity 1.1.3.3 writes. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It writes the constraints record."
export const e1_1_3_3: Element = {
  id: "1.1.3.3", level: 4, parent: E1_1_3,
  pcf_id: 10031,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Process, words: "each current process" }, {
    question: { record: Metric },
    measured: { record: Metric },
    calculation: { computed: MetricCalculation, from: E13_7_3_4 },
    latest: { record: MetricReading },
    baseline: { record: ProcessBaseline, writer: E1_1_3_3 },
    target: { record: Metric },
    owner: { record: Metric },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Constraints, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("no record type holds a process baseline, so its program has no task that reads anything yet, and the view names only what the process reads"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("how each current process is doing is seen in a figure that means the same thing each time and asks someone to act", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10032, name: "Analyze systems and technology"
// APQC PCF 8.0, element 10032, definition: "Analyzing the capabilities of technology and process automation systems deployed within the organization in order to direct future associated processes. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct a broad-based survey to examine various aspects associated with such systems and technologies, with the objective of identifying key facets that are of interest. Investigate the intended purpose, purpose served, utility, longevity, remaining service-life, repair or service requirements, etc."
// Ours, printed from the slots below, name: "Analyze the business environment in the systems and technology of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the systems and technology of the business, so that the business sees what in the systems and technology of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the connection record and the configuration item record. Which way each condition moves is stated by performance trends, which activity 13.7.3.5 computes. What each could do to the business is stated by the connection record and the configuration item record. What shows that it is so is stated by operations health, which process 8.7.6 computes. What the business does about it is stated by the change request record. When it is read again is stated by the freshness profiles record. It reads the connection record."
export const e1_1_3_4: Element = {
  id: "1.1.3.4", level: 4, parent: E1_1_3,
  pcf_id: 10032,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheSystems, {
    // Which outside systems are connected or failing and what each holds; what else the systems are made of, version and owner.
    conditions: [{ record: Connection }, { record: ConfigurationItem }],
    direction: { computed: PerformanceTrends, from: E13_7_3_5 },
    // What goes stale, blocks or degrades when a connection fails, and how much is lost while an item is down.
    effect: [{ record: Connection }, { record: ConfigurationItem }],
    evidence: { computed: OperationsHealth, from: E8_7_6 },
    answer: { record: ChangeRequest },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: hole("no record type holds what this analysis finds: the view says it reads the connections and names no record it writes"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: Connection, place: "inside" }], VIEW_AND_PROGRAM),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("direct future associated processes", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10033, name: "Analyze financial health"
// APQC PCF 8.0, element 10033, definition: "Appraising the financial state of the organization so that management can create resource allocation strategies. Scrutinize the organization's financials--including balance sheets, statements of income, cash-flows, equity holdings, and liquidity-- with the objective of understanding the organization's financial health and capacities. (This analysis directly feeds into Conduct organizational restructuring opportunities [16792] and Define a business concept and long-term vision [17040].)"
// Ours, printed from the slots below, name: "Analyze the business environment in the finances of the business"
// Ours, printed from the slots below, definition: "Analyze the business environment in the finances of the business, so that the business sees what in the finances of the business can help or hinder its objectives, early enough to act on it. The conditions now are stated by the money summary record. Which way each condition moves is stated by the money summary record and the forecast record. What each could do to the business is stated by the swot record that activity 1.1.3.6 writes. What shows that it is so is stated by the financial statement record. What the business does about it is stated by the budget record. When it is read again is stated by the freshness profiles record. It reads the money summary record."
export const e1_1_3_5: Element = {
  id: "1.1.3.5", level: 4, parent: E1_1_3,
  pcf_id: 10033,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, TheFinances, {
    // The cash, what comes in and goes out each month, and the runway.
    conditions: { record: MoneySummary },
    // Whether cash grows or shrinks each month, and the cash expected in each period to come.
    direction: [{ record: MoneySummary }, { record: Forecast }],
    effect: { record: Swot, writer: E1_1_3_6 },
    evidence: { record: FinancialStatement },
    // What the business plans to earn and to spend.
    answer: { record: Budget },
    review: { record: FreshnessProfiles },
  }), TEMPLATE_DRAFT),
  outputs: hole("no record type holds what this analysis finds: the view says it reads the money summary and names no record it writes"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([{ record: MoneySummary, place: "inside" }], VIEW_DRAFT),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("the business sees what in the finances of the business can help or hinder its objectives, early enough to act on it", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10034, name: "Identify core competencies"
// APQC PCF 8.0, element 10034, definition: "Determining a strategically significant aggregate of competence and capacities that differentiates the organization in the market. Identify distinguishing attributes including unique skills and resources and its brand and services in the marketplace. Have senior executives and management personnel assess competencies in order to further develop these capabilities into distinct commercial value propositions."
// Ours, printed from the slots below, name: "Identify each competence of the business"
// Ours, printed from the slots below, definition: "Identify each competence of the business, so that the business knows what the business can be relied on to do, what must be bought or learned, and what others cannot easily copy. Whose ability it is is stated by the skill record and the team plan record. The result it reaches is stated by the value proposition record. It has been shown by the swot record that activity 1.1.3.6 writes. What keeps others from copying it is stated by the value proposition record. It rests on the people record and the connection record. It is kept up by the training plan record. It reads the product, team plan, connection, money summary, budget, goal, constraints and swot records. It writes the swot record."
export const e1_1_3_6: Element = {
  id: "1.1.3.6", level: 4, parent: E1_1_3,
  pcf_id: 10034,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CompetenceTemplate, { of: BUSINESS, words: "the business" }, {
    // Which person holds each skill and at which level; which role, agent or person, does each piece of work.
    holder: [{ record: Skill }, { record: TeamPlan }],
    // Why the customers choose this business, and which customers.
    result: { record: ValueProposition },
    // Each strength names the records that show it, and the exit check refuses one that names none.
    proof: { record: Swot, writer: E1_1_3_6 },
    // The advantage that cannot easily be copied or bought.
    hard_to_copy: { record: ValueProposition },
    // What the people can do, and the outside systems they work with.
    rests_on: [{ record: People }, { record: Connection }],
    upkeep: { record: TrainingPlan },
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Budget, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Swot, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("further develop these capabilities into distinct commercial value propositions", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};
