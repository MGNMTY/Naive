// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_2, E6_2_1, E6_2_1_1, E6_2_1_2, E6_2_1_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ForecastTemplate, MetricTemplate, PlanTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Activity } from "../../../records/types/activity.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Judgment } from "../../../records/types/judgment.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ContactForecastComputation = owed("contact-forecast", "computation", "a computation with no module yet");
const WorkforceUtilizationComputation = owed("workforce-utilization", "computation", "a computation with no module yet");
const ContactForecast = owed("contact-forecast", "record-type", "a derived record type with no module yet");
const WorkforceUtilization = owed("workforce-utilization", "record-type", "a derived record type with no module yet");
const StaffScheduleRequest = owed("staff-schedule", "request", "a request kind with no module yet", "staff schedule");
const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ContactForecastPassedCapacity = owed("contact-forecast-passed-capacity", "trigger", "an event with no module yet", "the contact forecast moves past capacity");
const PeriodStarted = owed("period-started", "trigger", "a schedule with no module yet", "a period starts");

// APQC PCF 8.0, element 10387, name: "Plan and manage customer service work force"
// APQC PCF 8.0, element 10387, definition: "Planning and administering workforce operations for customer service provision by taking care of customer services requests/inquiries, as well as the complaints."
// Ours, printed from the slots below, name: "Manage the plan for staffing customer service"
// Ours, printed from the slots below, definition: "Manage the plan for staffing customer service, so that those who work on staffing customer service reach one result by a date, and each knows their part. The result it is meant to reach is stated by the support policy record. The work that gets there is stated by contact forecast, which activity 6.2.1.1 computes. Who does each part is stated by the team plan record. By when each part is done is stated by a staff schedule request that activity 6.2.1.2 raises and the shift schedule record. The money and hours it may use are stated by nothing, because the team plan holds roles and tasks and no cost for customer service. What it takes for granted is stated by contact forecast, which activity 6.2.1.1 computes. Whether it is on course is seen from workforce utilization, which activity 6.2.1.3 computes and the support case record. It is approved only by the decision rights record. It starts when a period starts or the contact forecast moves past capacity. It reads the support case, support policy, team plan and product records. It is held to the support policy record. The customer service agent performs it. It writes the support case record. It raises a staff schedule request. It computes contact forecast and workforce utilization."
export const e6_2_1: Element = {
  id: "6.2.1", level: 3, parent: E6_2,
  pcf_id: 10387,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: TeamPlan, words: "staffing customer service" }, {
    result: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    work: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    who: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    dates: proposed([{ request: StaffScheduleRequest, raised_by: E6_2_1_2 }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    cost: proposed({ none: "the team plan holds roles and tasks and no cost for customer service" }, TEMPLATE_DRAFT),
    assumptions: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: WorkforceUtilizationComputation, from: E6_2_1_3 }, { record: SupportCase }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContactForecast, type: "computed", place: "inside", by: ContactForecastComputation },
    { record: WorkforceUtilization, type: "computed", place: "inside", by: WorkforceUtilizationComputation },
    { record: SupportCase, type: "stored", place: "inside" },
    { record: StaffScheduleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: SupportPolicy, source: E6 }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodStarted },
    { kind: "event", ref: ContactForecastPassedCapacity },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10390, name: "Forecast volume of customer service contacts"
// APQC PCF 8.0, element 10390, definition: "Projecting the total workforce required to service customer service inquiries in order to effectively predict the volume of vendor contracts required. Estimate the number of the customer service contracts in an agreed-upon time frame in order to strategically maintain the workforce necessitated for customer inquires. Analyze historical data around customer service contracts, the universe of customer inquiries, frequency of inquiries, servicing capability (per head) of the employees, etc."
// Ours, printed from the slots below, name: "Make the forecast of customer contacts"
// Ours, printed from the slots below, definition: "Make the forecast of customer contacts, so that the business prepares for the customer contacts it is likely to see, and learns how far off it was. What is expected is stated by contact forecast, which activity 6.2.1.1 computes. The period it is for is stated by contact forecast, which activity 6.2.1.1 computes. It is worked out from the support case record. What it takes for granted is stated by the support policy record and the product record. The certainty is stated by nothing, because the forecast gives one figure and no range around it. How far off it turned out is seen from contact forecast, which activity 6.2.1.1 computes and the support case record. It starts when a period starts or the contact forecast moves past capacity. It reads the support case, support policy and product records. It is held to the support policy record. The customer service agent performs it. It computes contact forecast."
export const e6_2_1_1: Element = {
  id: "6.2.1.1", level: 4, parent: E6_2_1,
  pcf_id: 10390,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ForecastTemplate, { of: SupportCase, words: "customer contacts" }, {
    figure: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: ContactForecastComputation, from: E6_2_1_1 }, TEMPLATE_DRAFT),
    basis: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    assumes: proposed([{ record: SupportPolicy }, { record: Product }], TEMPLATE_DRAFT),
    sure: proposed({ none: "the forecast gives one figure and no range around it" }, TEMPLATE_DRAFT),
    error: proposed([{ computed: ContactForecastComputation, from: E6_2_1_1 }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ContactForecast, type: "computed", place: "inside", by: ContactForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("strategically maintain the workforce necessitated for customer inquires", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10391, name: "Schedule customer service workforce"
// APQC PCF 8.0, element 10391, definition: "Deploying the workforce to manage customer service contracts. Create a systematic summary of the operations and service required, as well as the specific amount of workforce that is to be deployed to the customer service operations. Ensure workforce is directly proportional to the estimated forecast of customer service contracts."
// Ours, printed from the slots below, name: "Request the schedule for answering customers"
// Ours, printed from the slots below, definition: "Request the schedule for answering customers, so that everyone and everything answering customers needs is there at the right time, and nothing is booked twice. What is scheduled is stated by a staff schedule request that activity 6.2.1.2 raises and the shift schedule record. When each item starts and ends is stated by the shift schedule record. Who and what each item needs is stated by the shift schedule record, the team plan record and contact forecast, which activity 6.2.1.1 computes. What must come before what is stated by nothing, because one shift does not wait on another. What gives way when two collide is stated by nothing, because the shift schedule does not say which shift gives way. An item is moved only by the shift schedule record. It starts when the contact forecast record is written. It reads the contact forecast and team plan records. It is held to the support policy record. The customer service agent performs it. It raises a staff schedule request."
export const e6_2_1_2: Element = {
  id: "6.2.1.2", level: 4, parent: E6_2_1,
  pcf_id: 10391,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("request", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ShiftSchedule, words: "answering customers" }, {
    items: proposed([{ request: StaffScheduleRequest, raised_by: E6_2_1_2 }, { record: ShiftSchedule }], TEMPLATE_DRAFT),
    times: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
    uses: proposed([{ record: ShiftSchedule }, { record: TeamPlan }, { computed: ContactForecastComputation, from: E6_2_1_1 }], TEMPLATE_DRAFT),
    order: proposed({ none: "one shift does not wait on another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "the shift schedule does not say which shift gives way" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: ShiftSchedule }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StaffScheduleRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContactForecast, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage customer service contracts", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10392, name: "Track work force utilization"
// APQC PCF 8.0, element 10392, definition: "Tracking the utilization of workforce deployed for managing customer service operations. Monitor the utility of the workforce deployed for managing customer service operations in order to evaluate its efficiency and cost effectiveness. Calculate the overall labor effectiveness, which measures the utility, performance, and quality of the workforce."
// Ours, printed from the slots below, name: "Track each metric of staff time spent on customers"
// Ours, printed from the slots below, definition: "Track each metric of staff time spent on customers, so that how staff time spent on customers is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the support case record and the team plan record. It is worked out by the metric record. The latest reading is workforce utilization, which activity 6.2.1.3 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a period starts or the contact forecast moves past capacity. It reads the support case and team plan records. It is held to the support policy record. The customer service agent performs it. It computes workforce utilization."
export const e6_2_1_3: Element = {
  id: "6.2.1.3", level: 4, parent: E6_2_1,
  pcf_id: 10392,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.57), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: TeamPlan, words: "staff time spent on customers" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: SupportCase }, { record: TeamPlan }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: WorkforceUtilizationComputation, from: E6_2_1_3 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WorkforceUtilization, type: "computed", place: "inside", by: WorkforceUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("evaluate its efficiency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10393, name: "Monitor and evaluate quality of customer interactions with customer service representatives"
// APQC PCF 8.0, element 10393, definition: "Tracking and determining the quality of interactions between the customer and customer representatives. Use technology, including artificial intelligence (AI), to record and effectively assess customer representatives' interactions."
// Ours, printed from the slots below, name: "Make the assessment of the treatment customers get from staff"
// Ours, printed from the slots below, definition: "Make the assessment of the treatment customers get from staff, so that whether the treatment customers get from staff is good enough is known from evidence, and something is done about it. What is looked at is stated by the support case record. It is held against the support policy record. The evidence is stated by the support case record and the activity record. What was found is stated by the support case record. Who judges is stated by the judgment record. What is done about it is stated by nothing, because no record says what follows when a contact is scored low. It starts when a period starts or the contact forecast moves past capacity. It reads the support case and support policy records. It is held to the support policy record. The customer service agent performs it. It writes the support case record."
export const e6_2_1_4: Element = {
  id: "6.2.1.4", level: 4, parent: E6_2_1,
  pcf_id: 10393,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: SupportCase, words: "the treatment customers get from staff" }, {
    of: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    against: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: SupportCase }, { record: Activity }], TEMPLATE_DRAFT),
    found: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    by: proposed({ record: Judgment }, TEMPLATE_DRAFT),
    next: proposed({ none: "no record says what follows when a contact is scored low" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
