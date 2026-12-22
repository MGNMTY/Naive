// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E5_2, E5_2_1, E5_2_2 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { E7_1_2, E7_7_8 } from "../../human-capital/pcf/handles.ts";
import { E3_3_3 } from "../../marketing-and-sales/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ResourceForecastAccuracyComputation, ServiceDemandComputation, SkillGapComputation } from "../../metamodel/owed-computations.ts";
import { FunctionSwitchControl } from "../../metamodel/owed-controls.ts";
import { AgreedDemandDecision } from "../../metamodel/owed-decisions.ts";
import { Relationship, ResourceForecastAccuracy, ServiceDemand, ServiceRun, SkillGap } from "../../metamodel/owed-records.ts";
import { ServiceDemandLinesInTheForecastRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ServiceDeliveryAgent } from "../../metamodel/owed-roles.ts";
import { OpportunityStageChanged, ServiceEngagementClosed, ServiceEngagementSigned, WeeklyReviewDue } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 20041, name: "Manage service delivery resource demand"
// APQC PCF 8.0, element 20041, definition: "Ensuring necessary resources are maintained through monitoring pipeline, developing forecasts, and collaborating with customers. Determine skills needed for service deliver and forecast customer orders. Monitor forecasted orders and modify if where needed. Measure forecast accuracy."
export const e5_2_1: Element = {
  id: "5.2.1", level: 3, parent: E5_2,
  pcf_id: 20041,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E5_2_2,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_7_8,"kind":"input"},{"to":E3_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20042, name: "Monitor pipeline"
// APQC PCF 8.0, element 20042, definition: "Tracking potential opportunities as they move through the various stages of the pipeline."
export const e5_2_1_1: Element = {
  id: "5.2.1.1", level: 4, parent: E5_2_1,
  pcf_id: 20042,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20043, name: "Develop baseline forecasts"
// APQC PCF 8.0, element 20043, definition: "Identifying the demand anticipated for the organization's services. Estimate future demand for services using historical data, analysis of the market environment, and external data."
export const e5_2_1_2: Element = {
  id: "5.2.1.2", level: 4, parent: E5_2_1,
  pcf_id: 20043,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceDemand, type: "computed", place: "inside", by: ServiceDemandComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Opportunity, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20044, name: "Collaborate with customers"
// APQC PCF 8.0, element 20044, definition: "Providing a collaborative meeting in which to engage the customer to understand the scope of their needs and constructing solutions based on need and constraints."
export const e5_2_1_3: Element = {
  id: "5.2.1.3", level: 4, parent: E5_2_1,
  pcf_id: 20044,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("collaborate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20045, name: "Develop consensus forecast"
// APQC PCF 8.0, element 20045, definition: "Arriving at a consensus over the forecasted levels of demand for services by analyzing baseline forecasts and customer input."
export const e5_2_1_4: Element = {
  id: "5.2.1.4", level: 4, parent: E5_2_1,
  pcf_id: 20045,
  verb: { generic: hole("not derived yet"), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20046, name: "Determine availability of skills to deliver on current and forecast customer orders"
// APQC PCF 8.0, element 20046, definition: "Identifying what skillset is necessary for the delivery of opportunities. Determine the forecast of customer orders based upon those skillsets and the resources available."
export const e5_2_1_5: Element = {
  id: "5.2.1.5", level: 4, parent: E5_2_1,
  pcf_id: 20046,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.48), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SkillGap, type: "computed", place: "inside", by: SkillGapComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceDemand, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Skill, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver on current and forecast customer orders", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20047, name: "Monitor activity against forecast and revise forecast"
// APQC PCF 8.0, element 20047, definition: "Overseeing all activities necessary to deliver services to customer. Revise forecast to account for any issues that may arise. This could be changes in market trend, resource changes, etc."
export const e5_2_1_6: Element = {
  id: "5.2.1.6", level: 4, parent: E5_2_1,
  pcf_id: 20047,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ServiceDemandLinesInTheForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver services to customer", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20048, name: "Evaluate and revise forecasting approach"
// APQC PCF 8.0, element 20048, definition: "Recognizing potential problems in the current forecast and making the necessary changes to align the forecast meet demand."
export const e5_2_1_7: Element = {
  id: "5.2.1.7", level: 4, parent: E5_2_1,
  pcf_id: 20048,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the activity decides a change to the forecasting method, and the process lists no such decision; agreed demand is a different decision"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed([
    { record: ResourceForecastAccuracy, place: "inside" },
    { record: ServiceDemand, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E5_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20049, name: "Measure forecast accuracy"
// APQC PCF 8.0, element 20049, definition: "Analyzing forecasting against actuals to determine accuracy. Modify forecasting to align with actual need."
export const e5_2_1_8: Element = {
  id: "5.2.1.8", level: 4, parent: E5_2_1,
  pcf_id: 20049,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ResourceForecastAccuracy, type: "computed", place: "inside", by: ResourceForecastAccuracyComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Forecast, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: ServiceRun, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine accuracy", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};
