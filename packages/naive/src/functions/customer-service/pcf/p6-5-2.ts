// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_5, E6_5_2 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_4_1, E13_4_4, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E3_1_1, E3_3_5, E3_3_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_2_2, E2_2_3 } from "../../products/pcf/handles.ts";
import { E11_3_1 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_1_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_2_8, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ComplaintSatisfactionComputation, QuestionClusterComputation } from "../../metamodel/owed-computations.ts";
import { OneDecisionPerClusterPerRoundControl } from "../../metamodel/owed-controls.ts";
import { AnswerClusterDecision } from "../../metamodel/owed-decisions.ts";
import { ComplaintAnalysis, ComplaintSatisfaction, QuestionCluster } from "../../metamodel/owed-records.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { ComplaintClosed, ReviewWindowRolled } from "../../metamodel/owed-triggers.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 10402, name: "Measure customer satisfaction with customer- complaint handling and resolution"
// APQC PCF 8.0, element 10402, definition: "Measuring the satisfaction level of customers as pertains to how their complaints are handled and resolved. This process element requires the organization to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention. The feedback received can be used to develop concepts for new opportunities to boost the level of customer satisfaction."
export const e6_5_2: Element = {
  id: "6.5.2", level: 3, parent: E6_5,
  pcf_id: 10402,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: ComplaintSatisfaction, type: "computed", place: "inside", by: ComplaintSatisfactionComputation },
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: SupportPolicy, source: E6 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ComplaintClosed },
    { kind: "schedule", ref: ReviewWindowRolled },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: proposed([{"to":E1_2_8,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E3_3_6,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E3_1_1,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E13_4_4,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E2_2_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E11_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 11236, name: "Solicit customer feedback on complaint handling and resolution"
// APQC PCF 8.0, element 11236, definition: "Requesting customer feedback on the process of handling and resolving customer complaints. Obtain information about the effectiveness and performance of the customer complaint handling process from the customers through various means (e.g., online and by phone)."
export const e6_5_2_1: Element = {
  id: "6.5.2.1", level: 4, parent: E6_5_2,
  pcf_id: 11236,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportCase, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11237, name: "Analyze customer complaint data and identify improvement opportunities"
// APQC PCF 8.0, element 11237, definition: "Examining the information obtained through handling and resolving complaints for development/improvement opportunities. Categorize the customer complaints data on the basis of speed, accuracy, courtesy, price, product choice, availability, hours, location, etc. Determine complaint patterns in order to diagnose areas needing enhancement."
export const e6_5_2_2: Element = {
  id: "6.5.2.2", level: 4, parent: E6_5_2,
  pcf_id: 11237,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ComplaintSatisfaction, type: "computed", place: "inside", by: ComplaintSatisfactionComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("diagnose areas needing enhancement", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11689, name: "Identify common customer complaints"
// APQC PCF 8.0, element 11689, definition: "Determining complaint patterns in order to identify common issues. Document common problems for correction."
export const e6_5_2_3: Element = {
  id: "6.5.2.3", level: 4, parent: E6_5_2,
  pcf_id: 11689,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: QuestionCluster, type: "computed", place: "inside", by: QuestionClusterComputation },
    { record: AnswerClusterDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: ComplaintAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_5_2 },
    { ref: OneDecisionPerClusterPerRoundControl, source: E6_5_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("identify common issues", DEFINITION_CUE, 0.89, ["grounded"]),
  arrows: hole("not derived yet"),
};
