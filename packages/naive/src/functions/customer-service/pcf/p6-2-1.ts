// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_2, E6_2_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ContactForecastComputation, WorkforceUtilizationComputation } from "../../metamodel/owed-computations.ts";
import { ContactForecast, WorkforceUtilization } from "../../metamodel/owed-records.ts";
import { StaffScheduleRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { ContactForecastPassedCapacity, PeriodStarted } from "../../metamodel/owed-triggers.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10387, name: "Plan and manage customer service work force"
// APQC PCF 8.0, element 10387, definition: "Planning and administering workforce operations for customer service provision by taking care of customer services requests/inquiries, as well as the complaints."
export const e6_2_1: Element = {
  id: "6.2.1", level: 3, parent: E6_2,
  pcf_id: 10387,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10390, name: "Forecast volume of customer service contacts"
// APQC PCF 8.0, element 10390, definition: "Projecting the total workforce required to service customer service inquiries in order to effectively predict the volume of vendor contracts required. Estimate the number of the customer service contracts in an agreed-upon time frame in order to strategically maintain the workforce necessitated for customer inquires. Analyze historical data around customer service contracts, the universe of customer inquiries, frequency of inquiries, servicing capability (per head) of the employees, etc."
export const e6_2_1_1: Element = {
  id: "6.2.1.1", level: 4, parent: E6_2_1,
  pcf_id: 10390,
  verb: { generic: hole("not derived yet"), content: proposed("forecast", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContactForecast, type: "computed", place: "inside", by: ContactForecastComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("strategically maintain the workforce necessitated for customer inquires", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10391, name: "Schedule customer service workforce"
// APQC PCF 8.0, element 10391, definition: "Deploying the workforce to manage customer service contracts. Create a systematic summary of the operations and service required, as well as the specific amount of workforce that is to be deployed to the customer service operations. Ensure workforce is directly proportional to the estimated forecast of customer service contracts."
export const e6_2_1_2: Element = {
  id: "6.2.1.2", level: 4, parent: E6_2_1,
  pcf_id: 10391,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("schedule", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: StaffScheduleRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContactForecast, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SupportPolicy, source: E6_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage customer service contracts", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10392, name: "Track work force utilization"
// APQC PCF 8.0, element 10392, definition: "Tracking the utilization of workforce deployed for managing customer service operations. Monitor the utility of the workforce deployed for managing customer service operations in order to evaluate its efficiency and cost effectiveness. Calculate the overall labor effectiveness, which measures the utility, performance, and quality of the workforce."
export const e6_2_1_3: Element = {
  id: "6.2.1.3", level: 4, parent: E6_2_1,
  pcf_id: 10392,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.57), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkforceUtilization, type: "computed", place: "inside", by: WorkforceUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("evaluate its efficiency", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10393, name: "Monitor and evaluate quality of customer interactions with customer service representatives"
// APQC PCF 8.0, element 10393, definition: "Tracking and determining the quality of interactions between the customer and customer representatives. Use technology, including artificial intelligence (AI), to record and effectively assess customer representatives' interactions."
export const e6_2_1_4: Element = {
  id: "6.2.1.4", level: 4, parent: E6_2_1,
  pcf_id: 10393,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
