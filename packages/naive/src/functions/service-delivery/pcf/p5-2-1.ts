// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_2, E5_2_1, E5_2_1_1, E5_2_1_2, E5_2_1_3, E5_2_1_4, E5_2_1_5, E5_2_1_6, E5_2_1_8, E5_2_2, E5_2_2_2, E5_2_3_1 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E7_1_2, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E3_3_3 } from "../../marketing-and-sales/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, DecisionTemplate, ForecastTemplate, InformationTemplate, MetricTemplate, ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ResourceForecastAccuracyComputation = owed("resource-forecast-accuracy", "computation", "a computation with no module yet");
const ResourcePlanComputation = owed("resource-plan", "computation", "a computation with no module yet");
const ServiceDemandComputation = owed("service-demand", "computation", "a computation with no module yet");
const SkillGapComputation = owed("skill-gap", "computation", "a computation with no module yet");
const FunctionSwitchControl = owed("function-switch", "control", "a rule the function views name, with no module yet", "function switch");
const AgreedDemandDecision = owed("agreed-demand", "decision", "a decision kind with no module yet", "agreed demand");
const CoverCapacityGapDecision = owed("cover-capacity-gap", "decision", "a decision kind with no module yet", "cover capacity gap");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const ResourceForecastAccuracy = owed("resource-forecast-accuracy", "record-type", "a derived record type with no module yet");
const ServiceDemand = owed("service-demand", "record-type", "a derived record type with no module yet");
const ServiceRun = owed("service-run", "record-type", "the function views name it; its schema is not built");
const SkillGap = owed("skill-gap", "record-type", "a derived record type with no module yet");
const DeliveryTrainingRequest = owed("delivery-training", "request", "a request kind with no module yet", "delivery training");
const ServiceDemandLinesInTheForecastRequest = owed("service-demand-lines-in-the-forecast", "request", "a request kind with no module yet", "service demand lines in the forecast");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OpportunityStageChanged = owed("opportunity-stage-changed", "trigger", "an event with no module yet", "an opportunity changes stage");
const ServiceEngagementClosed = owed("service-engagement-closed", "trigger", "an event with no module yet", "a service engagement is closed");
const ServiceEngagementSigned = owed("service-engagement-signed", "trigger", "an event with no module yet", "a service engagement is signed");
const WeeklyReviewDue = owed("weekly-review-due", "trigger", "a schedule with no module yet", "the weekly review falls due");

// APQC PCF 8.0, element 20041, name: "Manage service delivery resource demand"
// APQC PCF 8.0, element 20041, definition: "Ensuring necessary resources are maintained through monitoring pipeline, developing forecasts, and collaborating with customers. Determine skills needed for service deliver and forecast customer orders. Monitor forecasted orders and modify if where needed. Measure forecast accuracy."
// Ours, printed from the slots below, name: "Manage the forecast of demand for delivery work and skills"
// Ours, printed from the slots below, definition: "Manage the forecast of demand for delivery work and skills, so that the business prepares for the demand for delivery work and skills it is likely to see, and learns how far off it was. What is expected is stated by service demand, which activity 5.2.1.2 computes, skill gap, which activity 5.2.1.5 computes and the agreed demand decision. The period it is for is stated by the forecast record. It is worked out from the opportunity record, the service engagement record and the service run record. What it takes for granted is stated by the forecast record. The certainty is stated by nothing, because no record says how sure the expected amount of work is. How far off it turned out is seen from resource forecast accuracy, which activity 5.2.1.8 computes. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the opportunity, service offer, service engagement, service run, skill, people, forecast and relationship records. It is held to the function switch and decision rights records. The service delivery agent performs it. It records the agreed demand decision. It raises a service demand lines in the forecast request. It computes service demand, skill gap and resource forecast accuracy."
export const e5_2_1: Element = {
  id: "5.2.1", level: 3, parent: E5_2,
  pcf_id: 20041,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: ServiceOffer, words: "demand for delivery work and skills" }, {
    figure: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { computed: SkillGapComputation, from: E5_2_1_5 }, { decision: AgreedDemandDecision }], TEMPLATE_DRAFT),
    horizon: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    assumes: proposed({ record: Forecast }, TEMPLATE_DRAFT),
    sure: proposed({ none: "no record says how sure the expected amount of work is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation },
    { record: SkillGap, type: "computed", place: "inside", by: SkillGapComputation },
    { record: ResourceForecastAccuracy, type: "computed", place: "inside", by: ResourceForecastAccuracyComputation },
    { record: AgreedDemandDecision, type: "stored", place: "inside" },
    { record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
    { record: Forecast, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: FunctionSwitchControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: WeeklyReviewDue },
    { kind: "event", ref: OpportunityStageChanged },
    { kind: "event", ref: ServiceEngagementSigned },
    { kind: "event", ref: ServiceEngagementClosed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E3_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20042, name: "Monitor pipeline"
// APQC PCF 8.0, element 20042, definition: "Tracking potential opportunities as they move through the various stages of the pipeline."
// Ours, printed from the slots below, name: "Monitor the forecast of new delivery work from open sales"
// Ours, printed from the slots below, definition: "Monitor the forecast of new delivery work from open sales, so that the business prepares for the new delivery work from open sales it is likely to see, and learns how far off it was. What is expected is stated by service demand, which activity 5.2.1.1 computes. The period it is for is stated by the opportunity record. It is worked out from the opportunity record and the service offer record. What it takes for granted is stated by nothing, because no record says what is taken for granted about sales still open. The certainty is stated by the opportunity record. How far off it turned out is seen from resource forecast accuracy, which activity 5.2.1.8 computes. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the opportunity and service offer records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes service demand."
export const e5_2_1_1: Element = {
  id: "5.2.1.1", level: 4, parent: E5_2_1,
  pcf_id: 20042,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: Opportunity, words: "new delivery work from open sales" }, {
    figure: proposed({ computed: ServiceDemandComputation, from: E5_2_1_1 }, TEMPLATE_DRAFT),
    horizon: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: ServiceOffer }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "no record says what is taken for granted about sales still open" }, TEMPLATE_DRAFT),
    sure: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    error: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20043, name: "Develop baseline forecasts"
// APQC PCF 8.0, element 20043, definition: "Identifying the demand anticipated for the organization's services. Estimate future demand for services using historical data, analysis of the market environment, and external data."
// Ours, printed from the slots below, name: "Develop the forecast of weekly delivery work for each service"
// Ours, printed from the slots below, definition: "Develop the forecast of weekly delivery work for each service, so that the business prepares for the weekly delivery work for each service it is likely to see, and learns how far off it was. What is expected is stated by service demand, which activity 5.2.1.2 computes. The period it is for is stated by service demand, which activity 5.2.1.2 computes. It is worked out from the opportunity record, the service offer record, the service engagement record and the service run record. What it takes for granted is stated by nothing, because the worked out demand does not list what it takes for granted. The certainty is stated by nothing, because the worked out demand does not say how sure it is. How far off it turned out is seen from resource forecast accuracy, which activity 5.2.1.8 computes. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the opportunity, service offer, service engagement and service run records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes service demand."
export const e5_2_1_2: Element = {
  id: "5.2.1.2", level: 4, parent: E5_2_1,
  pcf_id: 20043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ForecastTemplate, { of: ServiceOffer, words: "weekly delivery work for each service" }, {
    figure: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    horizon: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    basis: proposed([{ record: Opportunity }, { record: ServiceOffer }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    assumes: proposed({ none: "the worked out demand does not list what it takes for granted" }, TEMPLATE_DRAFT),
    sure: proposed({ none: "the worked out demand does not say how sure it is" }, TEMPLATE_DRAFT),
    error: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20044, name: "Collaborate with customers"
// APQC PCF 8.0, element 20044, definition: "Providing a collaborative meeting in which to engage the customer to understand the scope of their needs and constructing solutions based on need and constraints."
// Ours, printed from the slots below, name: "Gather the information about the work customers expect to ask for"
// Ours, printed from the slots below, definition: "Gather the information about the work customers expect to ask for, so that anyone who may see it can rely on what is on record about the work customers expect to ask for. What it says is stated by a service demand lines in the forecast request that activity 5.2.1.3 raises. Where it comes from is stated by the relationship record and the service engagement record. What it is used for is stated by the agreed demand decision. That it is right is shown by nothing, because nothing checks what a customer expects until the work is ordered. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the relationship and service engagement records. It is held to the function switch and decision rights records. The founder performs it. It raises a service demand lines in the forecast request."
export const e5_2_1_3: Element = {
  id: "5.2.1.3", level: 4, parent: E5_2_1,
  pcf_id: 20044,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "the work customers expect to ask for" }, {
    holds: proposed({ request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_3 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: AgreedDemandDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "nothing checks what a customer expects until the work is ordered" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20045, name: "Develop consensus forecast"
// APQC PCF 8.0, element 20045, definition: "Arriving at a consensus over the forecasted levels of demand for services by analyzing baseline forecasts and customer input."
// Ours, printed from the slots below, name: "Make the decision about how much delivery work to plan for"
// Ours, printed from the slots below, definition: "Make the decision about how much delivery work to plan for, so that the choice about how much delivery work to plan for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the agreed demand decision. What could be chosen is stated by service demand, which activity 5.2.1.2 computes and a service demand lines in the forecast request that activity 5.2.1.3 raises. The options are judged by nothing, because no record says how the worked out demand is weighed against what customers expect. What is known about each option is stated by service demand, which activity 5.2.1.2 computes and a service demand lines in the forecast request that activity 5.2.1.3 raises. Who may decide is stated by the decision rights record. What follows from it is stated by a service demand lines in the forecast request that activity 5.2.1.4 raises. It starts when the service demand record is written. It reads the service demand and service demand lines in the forecast records. It is held to the decision rights record. The founder performs it. It records the agreed demand decision. It raises a service demand lines in the forecast request."
export const e5_2_1_4: Element = {
  id: "5.2.1.4", level: 4, parent: E5_2_1,
  pcf_id: 20045,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Forecast, words: "how much delivery work to plan for" }, {
    question: proposed({ decision: AgreedDemandDecision }, TEMPLATE_DRAFT),
    options: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_3 }], TEMPLATE_DRAFT),
    criteria: proposed({ none: "no record says how the worked out demand is weighed against what customers expect" }, TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_3 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AgreedDemandDecision, type: "stored", place: "inside" },
    { record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceDemandLinesInTheForecastRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20046, name: "Determine availability of skills to deliver on current and forecast customer orders"
// APQC PCF 8.0, element 20046, definition: "Identifying what skillset is necessary for the delivery of opportunities. Determine the forecast of customer orders based upon those skillsets and the resources available."
// Ours, printed from the slots below, name: "Make the assessment of the set of skills on hand for work ordered and expected"
// Ours, printed from the slots below, definition: "Make the assessment of the set of skills on hand for work ordered and expected, so that whether the set of skills on hand for work ordered and expected is good enough is known from evidence, and something is done about it. What is looked at is stated by the skill record and the people record. It is held against service demand, which activity 5.2.1.2 computes, the service offer record and the service engagement record. The evidence is stated by the skill record. What was found is stated by skill gap, which activity 5.2.1.5 computes. Who judges is stated by nothing, because code works the figure out and no record names a person who judges it. What is done about it is stated by the cover capacity gap decision and a delivery training request that activity 5.2.3.1 raises. It starts when the service demand record is written. It reads the service demand, service offer, service engagement, skill and people records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes skill gap."
export const e5_2_1_5: Element = {
  id: "5.2.1.5", level: 4, parent: E5_2_1,
  pcf_id: 20046,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Skill, words: "the set of skills on hand for work ordered and expected" }, {
    of: proposed([{ record: Skill }, { record: People }], TEMPLATE_DRAFT),
    against: proposed([{ computed: ServiceDemandComputation, from: E5_2_1_2 }, { record: ServiceOffer }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Skill }, TEMPLATE_DRAFT),
    found: proposed({ computed: SkillGapComputation, from: E5_2_1_5 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code works the figure out and no record names a person who judges it" }, TEMPLATE_DRAFT),
    next: proposed([{ decision: CoverCapacityGapDecision }, { request: DeliveryTrainingRequest, raised_by: E5_2_3_1 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SkillGap, type: "computed", place: "inside", by: SkillGapComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver on current and forecast customer orders", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20047, name: "Monitor activity against forecast and revise forecast"
// APQC PCF 8.0, element 20047, definition: "Overseeing all activities necessary to deliver services to customer. Revise forecast to account for any issues that may arise. This could be changes in market trend, resource changes, etc."
// Ours, printed from the slots below, name: "Make each change to a delivery forecast that real work has overtaken"
// Ours, printed from the slots below, definition: "Make each change to a delivery forecast that real work has overtaken, so that a delivery forecast that real work has overtaken is altered on purpose, and what depended on the old way still works. What is altered is stated by the forecast record and a service demand lines in the forecast request that activity 5.2.1.6 raises. Why it is made is stated by the service engagement record and the service run record. Whom and what it touches is stated by resource plan, which activity 5.2.2.2 computes. What could go wrong is stated by nothing, because no record says what could go wrong when the forecast is revised. How it is undone is stated by nothing, because a revised forecast replaces the old one and nothing says how to go back. It is approved only by the decision rights record. That it took hold is shown by the forecast record. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the forecast, service engagement and service run records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a service demand lines in the forecast request."
export const e5_2_1_6: Element = {
  id: "5.2.1.6", level: 4, parent: E5_2_1,
  pcf_id: 20047,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Forecast, words: "a delivery forecast that real work has overtaken" }, {
    from_to: proposed([{ record: Forecast }, { request: ServiceDemandLinesInTheForecastRequest, raised_by: E5_2_1_6 }], TEMPLATE_DRAFT),
    reason: proposed([{ record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    touches: proposed({ computed: ResourcePlanComputation, from: E5_2_2_2 }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when the forecast is revised" }, TEMPLATE_DRAFT),
    back: proposed({ none: "a revised forecast replaces the old one and nothing says how to go back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: Forecast }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver services to customer", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20048, name: "Evaluate and revise forecasting approach"
// APQC PCF 8.0, element 20048, definition: "Recognizing potential problems in the current forecast and making the necessary changes to align the forecast meet demand."
// Ours, printed from the slots below, name: "Revise the process for forecasting delivery work"
// Ours, printed from the slots below, definition: "Revise the process for forecasting delivery work, so that forecasting delivery work comes out the same way each time, whoever does the work. What starts it is stated by the opportunity record and the service engagement record. What it takes in is stated by the opportunity record, the service offer record, the service engagement record and the service run record. The steps are stated by nothing, because no record holds the method the forecast is worked out by. The rules it is held to are stated by nothing, because the design names no decision that settles the forecasting method. What comes out is stated by service demand, which activity 5.2.1.2 computes. Whether it goes right is seen from resource forecast accuracy, which activity 5.2.1.8 computes. Who answers for it is stated by the forecast record. It starts when the service demand record is written. It reads the resource forecast accuracy and service demand records. It is held to the decision rights record. The founder performs it."
export const e5_2_1_7: Element = {
  id: "5.2.1.7", level: 4, parent: E5_2_1,
  pcf_id: 20048,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("revise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Forecast, words: "forecasting delivery work" }, {
    start: proposed([{ record: Opportunity }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Opportunity }, { record: ServiceOffer }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    steps: proposed({ none: "no record holds the method the forecast is worked out by" }, TEMPLATE_DRAFT),
    rules: proposed({ none: "the design names no decision that settles the forecasting method" }, TEMPLATE_DRAFT),
    result: proposed({ computed: ServiceDemandComputation, from: E5_2_1_2 }, TEMPLATE_DRAFT),
    watched: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Forecast }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("the activity decides a change to the forecasting method, and the process lists no such decision; agreed demand is a different decision"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([
    { record: ResourceForecastAccuracy, place: "inside" },
    { record: ServiceDemand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20049, name: "Measure forecast accuracy"
// APQC PCF 8.0, element 20049, definition: "Analyzing forecasting against actuals to determine accuracy. Modify forecasting to align with actual need."
// Ours, printed from the slots below, name: "Work out each metric of the forecast of delivery work"
// Ours, printed from the slots below, definition: "Work out each metric of the forecast of delivery work, so that how the forecast of delivery work is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the forecast record, the service engagement record and the service run record. It is worked out by the metric record. The latest reading is resource forecast accuracy, which activity 5.2.1.8 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the weekly review falls due, an opportunity changes stage, a service engagement is signed or a service engagement is closed. It reads the forecast, service engagement and service run records. It is held to the function switch and decision rights records. The service delivery agent performs it. It computes resource forecast accuracy."
export const e5_2_1_8: Element = {
  id: "5.2.1.8", level: 4, parent: E5_2_1,
  pcf_id: 20049,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Forecast, words: "the forecast of delivery work" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Forecast }, { record: ServiceEngagement }, { record: ServiceRun }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ResourceForecastAccuracyComputation, from: E5_2_1_8 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ResourceForecastAccuracy, type: "computed", place: "inside", by: ResourceForecastAccuracyComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to determine accuracy", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
