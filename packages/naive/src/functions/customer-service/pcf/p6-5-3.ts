// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_5, E6_5_3 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_2_6, E3_3_5, E3_3_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_1, E2_2_3 } from "../../products/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_7, E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { E4_1_2, E4_1_8 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ProductSatisfactionComputation } from "../../metamodel/owed-computations.ts";
import { ConsentControl } from "../../metamodel/owed-controls.ts";
import { ProductSatisfaction, Relationship } from "../../metamodel/owed-records.ts";
import { ProductFeedbackRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { ReviewWindowRolled, SalePassedSurveyDelay } from "../../metamodel/owed-triggers.ts";
import { Bug } from "../../../records/types/bug.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 10403, name: "Measure customer satisfaction with products and services"
// APQC PCF 8.0, element 10403, definition: "Calculating satisfaction levels of customers with products/services. Obtain customer feedback on products/services, as well as the effectiveness of the advertising campaigns. Examine this information to reach meaningful conclusions, which could then be used to enhance the customer service operations."
export const e6_5_3: Element = {
  id: "6.5.3", level: 3, parent: E6_5,
  pcf_id: 10403,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: ProductSatisfaction, type: "computed", place: "inside", by: ProductSatisfactionComputation },
    { record: ProductFeedbackRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ConsentControl, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: SalePassedSurveyDelay },
    { kind: "schedule", ref: ReviewWindowRolled },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to reach meaningful conclusions , which could then be used to enhance the customer service operations", DEFINITION_CUE, 0.98),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_1_1,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E3_2_6,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E4_1_2,"kind":"input"},{"to":E4_1_8,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 11238, name: "Gather and solicit post-sale customer feedback on products and services"
// APQC PCF 8.0, element 11238, definition: "Obtaining customer feedback/review on the quality and utility derived from the products/services after the sale is complete. Use techniques such as surveys, feedback boxes, and user activity and usability tests."
export const e6_5_3_1: Element = {
  id: "6.5.3.1", level: 4, parent: E6_5_3,
  pcf_id: 11238,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.52), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentControl, source: E6_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11239, name: "Solicit post-sale customer feedback on ad effectiveness"
// APQC PCF 8.0, element 11239, definition: "Assessing the influence of promotions on purchasing behavior. Use techniques such as surveys and product recognition tests, questionnaires or feedback flyers, and toll-free numbers in order to encourage customer interaction after the sale."
export const e6_5_3_2: Element = {
  id: "6.5.3.2", level: 4, parent: E6_5_3,
  pcf_id: 11239,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentControl, source: E6_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("encourage customer interaction after the sale", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20117, name: "Solicit customer feedback on cross-channel experience"
// APQC PCF 8.0, element 20117, definition: "Engaging with the customer to understand their cross-channel experience. Find out what channels were effective and what areas need improvement."
export const e6_5_3_3: Element = {
  id: "6.5.3.3", level: 4, parent: E6_5_3,
  pcf_id: 20117,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ConsentControl, source: E6_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to understand their cross - channel experience", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11240, name: "Analyze product and service satisfaction data and identify improvement opportunities"
// APQC PCF 8.0, element 11240, definition: "Assessing the information collected on customer satisfaction levels with products/services in order to determine areas for improvement. Examine the data and information extracted from the customer feedback and reviews to measure the satisfaction levels of the customers. Identify opportunities that could enhance the customer satisfaction levels and the overall customer service strategy."
export const e6_5_3_4: Element = {
  id: "6.5.3.4", level: 4, parent: E6_5_3,
  pcf_id: 11240,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductSatisfaction, type: "computed", place: "inside", by: ProductSatisfactionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to measure the satisfaction levels of the customers", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11241, name: "Provide feedback and insights to appropriate teams (product design/development, marketing, manufacturing)"
// APQC PCF 8.0, element 11241, definition: "Providing feedback from customers on products/services to the product management team. Analyze information collected through Gather and solicit post-sale customer feedback on products/services [11238]. Share with the product management team for consideration while improving existing offerings or developing new products/services."
export const e6_5_3_5: Element = {
  id: "6.5.3.5", level: 4, parent: E6_5_3,
  pcf_id: 11241,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.26), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductFeedbackRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductSatisfaction, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
