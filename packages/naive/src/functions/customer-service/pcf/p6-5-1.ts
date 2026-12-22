// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_5, E6_5_1 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_4_1, E13_4_4, E13_8_6, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E8_7_2 } from "../../it/pcf/handles.ts";
import { E3_1_1, E3_3_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_7, E1_2_8, E1_3_1, E1_3_7 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { HandlingSatisfactionComputation, QuestionClusterComputation } from "../../metamodel/owed-computations.ts";
import { OneDecisionPerClusterPerRoundControl } from "../../metamodel/owed-controls.ts";
import { AnswerClusterDecision } from "../../metamodel/owed-decisions.ts";
import { HandlingSatisfaction, HelpArticle, QuestionCluster, Relationship } from "../../metamodel/owed-records.ts";
import { AnswerClusterRequestRequest } from "../../metamodel/owed-requests.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { QuestionClusterCrossedLine, SupportCaseClosed, WeeklyContactReviewDue } from "../../metamodel/owed-triggers.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 10401, name: "Measure customer satisfaction with customer problems, requests, and inquiries handling"
// APQC PCF 8.0, element 10401, definition: "Calculating satisfaction levels of customers by effectively evaluating the process of handling requests/inquiries of customers. Effectively calculate the performance of customer-requests/inquiries handling and resolution. Obtain information regarding requests/inquiries handling and resolution through customer feedback. Use it to explore new ideas and opportunities for enhanced customer requests/inquiries handling and resolution process."
export const e6_5_1: Element = {
  id: "6.5.1", level: 3, parent: E6_5,
  pcf_id: 10401,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: HandlingSatisfaction, type: "computed", place: "inside", by: HandlingSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
    { record: AnswerClusterRequestRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6 },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SupportCaseClosed },
    { kind: "schedule", ref: WeeklyContactReviewDue },
    { kind: "event", ref: QuestionClusterCrossedLine },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to explore new ideas and opportunities for enhanced customer requests / inquiries handling and resolution process", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E8_7_2,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E3_1_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 11687, name: "Solicit customer feedback on customer service experience"
// APQC PCF 8.0, element 11687, definition: "Creating an avenue for which the customer can provide feedback on their experience with how their inquiry, problem, or request was handled."
export const e6_5_1_1: Element = {
  id: "6.5.1.1", level: 4, parent: E6_5_1,
  pcf_id: 11687,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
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
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11688, name: "Analyze customer service data and identify improvement opportunities"
// APQC PCF 8.0, element 11688, definition: "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues."
export const e6_5_1_2: Element = {
  id: "6.5.1.2", level: 4, parent: E6_5_1,
  pcf_id: 11688,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.46), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: HandlingSatisfaction, type: "computed", place: "inside", by: HandlingSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: HelpArticle, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_5_1 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6_5_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify areas in which improvements can be made", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 18126, name: "Provide customer feedback to product management on customer service experience"
// APQC PCF 8.0, element 18126, definition: "Handing over data to management to analyze common issues in regards to customer service."
export const e6_5_1_3: Element = {
  id: "6.5.1.3", level: 4, parent: E6_5_1,
  pcf_id: 18126,
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AnswerClusterRequestRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AnswerClusterDecision, place: "inside" },
    { record: QuestionCluster, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
