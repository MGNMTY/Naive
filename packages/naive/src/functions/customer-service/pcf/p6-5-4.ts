// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_5, E6_5_4 } from "./handles.ts";
import { E13_1_5, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_3_4 } from "../../finance/pcf/handles.ts";
import { E11_3_6 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { WarrantyPerformanceComputation } from "../../metamodel/owed-computations.ts";
import { WarrantyChangeDecision } from "../../metamodel/owed-decisions.ts";
import { WarrantyReportDocument } from "../../metamodel/owed-documents.ts";
import { WarrantyPerformance } from "../../metamodel/owed-records.ts";
import { CustomerServiceAgent, Founder } from "../../metamodel/owed-roles.ts";
import { PeriodEnded, WarrantyClaimFailedFraudRule } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SurveyResponse } from "../../../records/types/survey-response.record.ts";
import { Survey } from "../../../records/types/survey.record.ts";

// APQC PCF 8.0, element 12672, name: "Evaluate and manage warranty performance"
// APQC PCF 8.0, element 12672, definition: "Assessing the cost and effectiveness of warranties."
export const e6_5_4: Element = {
  id: "6.5.4", level: 3, parent: E6_5,
  pcf_id: 12672,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Survey, type: "stored", place: "inside" },
    { record: SurveyResponse, type: "stored", place: "inside" },
    { record: WarrantyPerformance, type: "computed", place: "inside", by: WarrantyPerformanceComputation },
    { record: WarrantyReportDocument, type: "compiled", place: "inside" },
    { record: WarrantyChangeDecision, type: "stored", place: "inside" },
    { record: SupportCase, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: WarrantyClaimFailedFraudRule },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20118, name: "Measure customer satisfaction with warranty handling and resolution"
// APQC PCF 8.0, element 20118, definition: "Evaluating how satisfied customers are with how product warranties are managed and resolved."
export const e6_5_4_1: Element = {
  id: "6.5.4.1", level: 4, parent: E6_5_4,
  pcf_id: 20118,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 12676, name: "Monitor and report on warranty management metrics"
// APQC PCF 8.0, element 12676, definition: "Comparing warranties by using applicable metrics to see how they are handled and resolved. Develop and submit reports that summarize significant conclusions."
export const e6_5_4_2: Element = {
  id: "6.5.4.2", level: 4, parent: E6_5_4,
  pcf_id: 12676,
  verb: { generic: hole("not derived yet"), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WarrantyPerformance, type: "computed", place: "inside", by: WarrantyPerformanceComputation },
    { record: WarrantyReportDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20119, name: "Identify improvement opportunities"
// APQC PCF 8.0, element 20119, definition: "Determining how warranties and warranty management can be made better and more efficient."
export const e6_5_4_3: Element = {
  id: "6.5.4.3", level: 4, parent: E6_5_4,
  pcf_id: 20119,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WarrantyChangeDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPerformance, place: "inside" },
    { record: SurveyResponse, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 12674, name: "Identify opportunities to eliminate warranty waste"
// APQC PCF 8.0, element 12674, definition: "Finding ways to phase out unused or seldom used warranties."
export const e6_5_4_4: Element = {
  id: "6.5.4.4", level: 4, parent: E6_5_4,
  pcf_id: 12674,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.47), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WarrantyChangeDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPerformance, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20120, name: "Investigate fraudulent claims"
// APQC PCF 8.0, element 20120, definition: "Reviewing and assessing claims that contain deliberately incorrect information or that have been submitted with the goal to deceive the system."
export const e6_5_4_5: Element = {
  id: "6.5.4.5", level: 4, parent: E6_5_4,
  pcf_id: 20120,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportCase, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E6_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
