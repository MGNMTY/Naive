// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_1, E8_1_5 } from "./handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ItDemandForecastComputation } from "../../metamodel/owed-computations.ts";
import { ItDemandForecast, ItServiceLevel } from "../../metamodel/owed-records.ts";
import { ContractRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { ItServiceLevelReviewDue, ServiceBecameActive } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20632, name: "Develop and manage IT service levels"
// APQC PCF 8.0, element 20632, definition: "Establishing and maintaining service levels for the provision of IT services and solutions. Design and maintain the IT services and solution catalogue, as well as service level agreements. Evaluate the performance of IT service level agreements. Communicate the results to the management."
export const e8_1_5: Element = {
  id: "8.1.5", level: 3, parent: E8_1,
  pcf_id: 20632,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ItServiceLevel, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: ItDemandForecast, type: "computed", place: "inside", by: ItDemandForecastComputation },
    { record: ContractRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceBecameActive },
    { kind: "schedule", ref: ItServiceLevelReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 20633, name: "Understand IT service requirements"
// APQC PCF 8.0, element 20633, definition: "Understand requirements related to information technology services considering enterprise-level effects and understand potential achievements in the business environment."
export const e8_1_5_1: Element = {
  id: "8.1.5.1", level: 4, parent: E8_1_5,
  pcf_id: 20633,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20634, name: "Forecast IT service demand"
// APQC PCF 8.0, element 20634, definition: "Forecasting demand for IT services using current business growth, research, and customer feedback. Refine these forecasts, inspect the approach used in creating forecasts, and determine its accuracy."
export const e8_1_5_2: Element = {
  id: "8.1.5.2", level: 4, parent: E8_1_5,
  pcf_id: 20634,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("forecast", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItDemandForecast, type: "computed", place: "inside", by: ItDemandForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20635, name: "Maintain IT services catalog"
// APQC PCF 8.0, element 20635, definition: "Maintain information about IT deliverables, prices, contact points, and processes for requesting a service."
export const e8_1_5_3: Element = {
  id: "8.1.5.3", level: 4, parent: E8_1_5,
  pcf_id: 20635,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Service, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20636, name: "Define service level agreement"
// APQC PCF 8.0, element 20636, definition: "Designing and maintaining commitment of service by performance evaluation of IT services and communicate the results to the management."
export const e8_1_5_4: Element = {
  id: "8.1.5.4", level: 4, parent: E8_1_5,
  pcf_id: 20636,
  verb: { generic: hole("not derived yet"), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ItDemandForecast, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20637, name: "Maintain IT customer contracts"
// APQC PCF 8.0, element 20637, definition: "Maintaining and documenting commitment of service to staff for information technology contracts including providing software or hardware solution through communication channels like phone, email, and on-site services."
export const e8_1_5_5: Element = {
  id: "8.1.5.5", level: 4, parent: E8_1_5,
  pcf_id: 20637,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContractRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20638, name: "Negotiate and establish service level agreements"
// APQC PCF 8.0, element 20638, definition: "Establish a service level agreement, which is a negotiated agreement designed to create a common understanding about services, priorities, and responsibilities."
export const e8_1_5_6: Element = {
  id: "8.1.5.6", level: 4, parent: E8_1_5,
  pcf_id: 20638,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: ItServiceLevel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_1_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create a common understanding about services , priorities , and responsibilities", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20640, name: "Develop and maintain improvement processes"
// APQC PCF 8.0, element 20640, definition: "Conveying the improvement opportunities for the business and level of IT services. Leverage the results obtained from the performance metrics of the business and IT service levels to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service-level structure. Communicate these opportunities to management in order for the improvements to take effect."
export const e8_1_5_7: Element = {
  id: "8.1.5.7", level: 4, parent: E8_1_5,
  pcf_id: 20640,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ItServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify and recognize any opportunities that would improve or enhance the efficiency of the business and IT service - level structure", DEFINITION_CUE, 0.78),
  arrows: hole("not derived yet"),
};
