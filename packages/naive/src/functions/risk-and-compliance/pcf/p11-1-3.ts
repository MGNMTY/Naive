// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_1, E11_1_2, E11_1_3, E11_1_3_3, E11_3_6, E11_4_1, E11_4_5 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_6_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1 } from "../../it/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { RisksDueComputation } from "../../metamodel/owed-computations.ts";
import { RiskToleranceDecision } from "../../metamodel/owed-decisions.ts";
import { RiskRegisterDocumentDocument } from "../../metamodel/owed-documents.ts";
import { RisksDue } from "../../metamodel/owed-records.ts";
import { ControlForATreatmentRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { FunctionOwnerAskedForRiskReview, FunctionProcessChanged, FunctionRecordChanged, RiskReviewDue } from "../../metamodel/owed-triggers.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 17462, name: "Manage business unit and function risk"
// APQC PCF 8.0, element 17462, definition: "Analyzing the threats a business unit/function faces to prioritize the controls it implements.."
export const e11_1_3: Element = {
  id: "11.1.3", level: 3, parent: E11_1,
  pcf_id: 17462,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: RisksDue, type: "computed", place: "inside", by: RisksDueComputation },
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: ControlForATreatmentRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Control, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: FunctionProcessChanged },
    { kind: "event", ref: FunctionRecordChanged },
    { kind: "request", ref: FunctionOwnerAskedForRiskReview },
    { kind: "schedule", ref: RiskReviewDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to prioritize the controls it implements", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: proposed([{"to":E11_4_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16456, name: "Identify risks"
// APQC PCF 8.0, element 16456, definition: "Developing a timely and continuous process to identify activities that might hinder a project's goals."
export const e11_1_3_1: Element = {
  id: "11.1.3.1", level: 4, parent: E11_1_3,
  pcf_id: 16456,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify activities that might hinder a project 's goals", DEFINITION_CUE, 0.72),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16457, name: "Assess risks using enterprise risk framework policies and procedures"
// APQC PCF 8.0, element 16457, definition: "Determining the possibility that a specified undesirable event will occur using established tools, implements, and frameworks. Use risk assessments to determine, for example, whether to undertake a particular venture, what rate of return a particular investment requires, and how to mitigate an activity's potential losses."
export const e11_1_3_2: Element = {
  id: "11.1.3.2", level: 4, parent: E11_1_3,
  pcf_id: 16457,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: RiskToleranceDecision, source: E11_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16458, name: "Develop mitigation plans for risks"
// APQC PCF 8.0, element 16458, definition: "Developing possibilities and arrangements to improve opportunities and reduce deviations to project objectives."
export const e11_1_3_3: Element = {
  id: "11.1.3.3", level: 4, parent: E11_1_3,
  pcf_id: 16458,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11_1_3 },
    { ref: DecisionRights, source: E11_1_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve opportunities and reduce deviations to project objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 18129, name: "Assess adequacy of insurance coverage"
// APQC PCF 8.0, element 18129, definition: "Evaluating the changing needs for insurance coverage. Research available insurance providers and offerings."
export const e11_1_3_3_1: Element = {
  id: "11.1.3.3.1", level: 5, parent: E11_1_3_3,
  pcf_id: 18129,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16459, name: "Implement mitigation plans for risks"
// APQC PCF 8.0, element 16459, definition: "Executing mitigation plans to improve opportunities and reduce deviations to project objectives."
export const e11_1_3_4: Element = {
  id: "11.1.3.4", level: 4, parent: E11_1_3,
  pcf_id: 16459,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: ControlForATreatmentRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16460, name: "Monitor risks"
// APQC PCF 8.0, element 16460, definition: "Identifying, examining, and recognizing/justifying any improbability in investment decision making."
export const e11_1_3_5: Element = {
  id: "11.1.3.5", level: 4, parent: E11_1_3,
  pcf_id: 16460,
  verb: { generic: hole("not derived yet"), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RisksDue, type: "computed", place: "inside", by: RisksDueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16461, name: "Analyze risk activities and update plans"
// APQC PCF 8.0, element 16461, definition: "Examining the impact of risk activities in order to update the existing scheme of risk management. Analyze and substantiate the potential for adverse consequences to occur. Consider the risks associated with the activity and the methods available to manage those risks."
export const e11_1_3_6: Element = {
  id: "11.1.3.6", level: 4, parent: E11_1_3,
  pcf_id: 16461,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: RisksDue, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to manage those risks", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16462, name: "Report on risk activities"
// APQC PCF 8.0, element 16462, definition: "Creating reports on risk activities, and communicating them to management. Prepare reports on the potential for adverse safety consequences."
export const e11_1_3_7: Element = {
  id: "11.1.3.7", level: 4, parent: E11_1_3,
  pcf_id: 16462,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
