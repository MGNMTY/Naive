// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_1, E11_1_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ExpectedLossComputation, RiskProcessConformanceComputation, RisksDueComputation, RiskTreatmentStatusComputation } from "../../metamodel/owed-computations.ts";
import { RiskToleranceDecision, RiskTreatmentDecision } from "../../metamodel/owed-decisions.ts";
import { RiskRegisterDocumentDocument } from "../../metamodel/owed-documents.ts";
import { ExpectedLoss, RiskProcessConformance, RisksDue, RiskTreatmentStatus } from "../../metamodel/owed-records.ts";
import { ObjectiveRequest, ReviewFunctionRisksRequest } from "../../metamodel/owed-requests.ts";
import { RiskAndComplianceAgent } from "../../metamodel/owed-roles.ts";
import { AuditFindingNamedNewRisk, ExerciseNamedNewRisk, IncidentNamedNewRisk, QuarterlyRiskReviewDue, RiskPolicyAccepted } from "../../metamodel/owed-triggers.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16445, name: "Oversee and coordinate enterprise risk management activities"
// APQC PCF 8.0, element 16445, definition: "Coordinating to plan, organize, lead, and control the activities of an organization in order to minimize the special effects of risk on capital and earnings."
export const e11_1_2: Element = {
  id: "11.1.2", level: 3, parent: E11_1,
  pcf_id: 16445,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("oversee", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: ExpectedLoss, type: "computed", place: "inside", by: ExpectedLossComputation },
    { record: RiskTreatmentDecision, type: "stored", place: "inside" },
    { record: RiskTreatmentStatus, type: "computed", place: "inside", by: RiskTreatmentStatusComputation },
    { record: RisksDue, type: "computed", place: "inside", by: RisksDueComputation },
    { record: RiskProcessConformance, type: "computed", place: "inside", by: RiskProcessConformanceComputation },
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: ReviewFunctionRisksRequest, type: "stored", place: "inside" },
    { record: ObjectiveRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Incident, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Exercise, place: "inside" },
    { record: Control, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RiskPolicyAccepted },
    { kind: "schedule", ref: QuarterlyRiskReviewDue },
    { kind: "event", ref: IncidentNamedNewRisk },
    { kind: "event", ref: AuditFindingNamedNewRisk },
    { kind: "event", ref: ExerciseNamedNewRisk },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16446, name: "Identify enterprise level risks"
// APQC PCF 8.0, element 16446, definition: "Determining risks that could thwart objectives, including crises that may impact customer service such as data breaches or significant product issues. Document and communicate the concern."
export const e11_1_2_1: Element = {
  id: "11.1.2.1", level: 4, parent: E11_1_2,
  pcf_id: 16446,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Incident, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Exercise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16447, name: "Assess risks to determine which to mitigate"
// APQC PCF 8.0, element 16447, definition: "Identifying options/actions to enhance opportunities and reduce threats. Recognize the root reasons of the identified risks."
export const e11_1_2_2: Element = {
  id: "11.1.2.2", level: 4, parent: E11_1_2,
  pcf_id: 16447,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: ExpectedLoss, type: "computed", place: "inside", by: ExpectedLossComputation },
    { record: RiskTreatmentDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11_1_2 },
    { ref: DecisionRights, source: E11_1_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance opportunities and reduce threats", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16448, name: "Develop risk mitigation and management strategy and integrate with existing performance management processes"
// APQC PCF 8.0, element 16448, definition: "Developing activities to improve opportunities and lessen threats. Specify the organization's objectives. Evolve strategies and policies to attain these objectives. Assign resources to project objectives."
export const e11_1_2_3: Element = {
  id: "11.1.2.3", level: 4, parent: E11_1_2,
  pcf_id: 16448,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Risk, type: "stored", place: "inside" },
    { record: ObjectiveRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: RiskTreatmentDecision, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16449, name: "Verify business unit and functional risk mitigation plans are implemented"
// APQC PCF 8.0, element 16449, definition: "Checking that the blueprint created for managing risk in individual business units and divisions is correctly effectuated. Validate the implementation of all activities geared to mitigate risks."
export const e11_1_2_4: Element = {
  id: "11.1.2.4", level: 4, parent: E11_1_2,
  pcf_id: 16449,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskTreatmentStatus, type: "computed", place: "inside", by: RiskTreatmentStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to mitigate risks", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16450, name: "Ensure risks and risk mitigation actions are monitored"
// APQC PCF 8.0, element 16450, definition: "Ensuring risk monitoring and mitigation activities. Monitor actions to enhance opportunities and reduce threats to project objectives."
export const e11_1_2_5: Element = {
  id: "11.1.2.5", level: 4, parent: E11_1_2,
  pcf_id: 16450,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 16451, name: "Report on enterprise risk activities"
// APQC PCF 8.0, element 16451, definition: "Creating a report of activities to address hazard risks, liability torts, financial risks, operational risks, social trends, competition, etc."
export const e11_1_2_6: Element = {
  id: "11.1.2.6", level: 4, parent: E11_1_2,
  pcf_id: 16451,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ExpectedLoss, place: "inside" },
    { record: RiskTreatmentStatus, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to address hazard risks", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16452, name: "Coordinate business unit and functional risk management activities"
// APQC PCF 8.0, element 16452, definition: "Coordinating risk management activities to improve opportunities and lessen threats. Specify the organization's objectives. Assign resources to project objectives."
export const e11_1_2_7: Element = {
  id: "11.1.2.7", level: 4, parent: E11_1_2,
  pcf_id: 16452,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("coordinate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ReviewFunctionRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16453, name: "Ensure that each business unit/function follows the enterprise risk management process"
// APQC PCF 8.0, element 16453, definition: "Checking each business unit's/function's options and activities to improve opportunities and lessen threats."
export const e11_1_2_8: Element = {
  id: "11.1.2.8", level: 4, parent: E11_1_2,
  pcf_id: 16453,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.41), content: proposed("ensure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskProcessConformance, type: "computed", place: "inside", by: RiskProcessConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16454, name: "Ensure that each business unit/function follows the enterprise risk reporting process"
// APQC PCF 8.0, element 16454, definition: "Checking the reporting process of each business unit's/function's options and activities to improve opportunities and lessen threats."
export const e11_1_2_9: Element = {
  id: "11.1.2.9", level: 4, parent: E11_1_2,
  pcf_id: 16454,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("ensure", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RiskProcessConformance, type: "computed", place: "inside", by: RiskProcessConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
