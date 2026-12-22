// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_1, E11_1_2, E11_1_2_2, E11_1_2_3, E11_1_2_4, E11_1_2_5, E11_1_2_7, E11_1_2_8, E11_1_2_9, E11_1_3_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, PlanTemplate, ReportTemplate, RequestTemplate, RiskTemplate, ScheduleTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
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
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExpectedLossComputation = owed("expected-loss", "computation", "a computation with no module yet");
const RiskProcessConformanceComputation = owed("risk-process-conformance", "computation", "a computation with no module yet");
const RisksDueComputation = owed("risks-due", "computation", "a computation with no module yet");
const RiskTreatmentStatusComputation = owed("risk-treatment-status", "computation", "a computation with no module yet");
const RiskToleranceDecision = owed("risk-tolerance", "decision", "a decision kind with no module yet", "risk tolerance");
const RiskTreatmentDecision = owed("risk-treatment", "decision", "a decision kind with no module yet", "risk treatment");
const RiskRegisterDocumentDocument = owed("risk-register-document", "document-kind", "a document kind with no module yet", "risk register document");
const ExpectedLoss = owed("expected-loss", "record-type", "a derived record type with no module yet");
const RiskProcessConformance = owed("risk-process-conformance", "record-type", "a derived record type with no module yet");
const RisksDue = owed("risks-due", "record-type", "a derived record type with no module yet");
const RiskTreatmentStatus = owed("risk-treatment-status", "record-type", "a derived record type with no module yet");
const ControlForATreatmentRequest = owed("control-for-a-treatment", "request", "a request kind with no module yet", "control for a treatment");
const ObjectiveRequest = owed("objective", "request", "a request kind with no module yet", "objective");
const ReviewFunctionRisksRequest = owed("review-function-risks", "request", "a request kind with no module yet", "review function risks");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AuditFindingNamedNewRisk = owed("audit-finding-named-new-risk", "trigger", "an event with no module yet", "an audit finding names a new risk");
const ExerciseNamedNewRisk = owed("exercise-named-new-risk", "trigger", "an event with no module yet", "an exercise names a new risk");
const IncidentNamedNewRisk = owed("incident-named-new-risk", "trigger", "an event with no module yet", "an incident names a new risk");
const QuarterlyRiskReviewDue = owed("quarterly-risk-review-due", "trigger", "a schedule with no module yet", "a quarter ends and the quarterly risk review is due");
const RiskPolicyAccepted = owed("risk-policy-accepted", "trigger", "an event with no module yet", "the risk policy is accepted");

// APQC PCF 8.0, element 16445, name: "Oversee and coordinate enterprise risk management activities"
// APQC PCF 8.0, element 16445, definition: "Coordinating to plan, organize, lead, and control the activities of an organization in order to minimize the special effects of risk on capital and earnings."
// Ours, printed from the slots below, name: "Oversee each risk to the business as a whole"
// Ours, printed from the slots below, definition: "Oversee each risk to the business as a whole, so that what could harm the business as a whole is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision and risk treatment status, which activity 11.1.2.4 computes. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record and risks due, which activity 11.1.2.5 computes. It starts when the risk policy is accepted, a quarter ends and the quarterly risk review is due, an incident names a new risk, an audit finding names a new risk or an exercise names a new risk. It reads the policy, goal, constraints, money summary, incident, audit finding, exercise and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record. It records the risk treatment decision. It raises a request to review function risks and an objective request. It computes expected loss, risk treatment status, risks due and risk process conformance. It compiles risk register document."
export const e11_1_2: Element = {
  id: "11.1.2", level: 3, parent: E11_1,
  pcf_id: 16445,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("oversee", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the business as a whole" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed([{ decision: RiskTreatmentDecision }, { computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16446, name: "Identify enterprise level risks"
// APQC PCF 8.0, element 16446, definition: "Determining risks that could thwart objectives, including crises that may impact customer service such as data breaches or significant product issues. Document and communicate the concern."
// Ours, printed from the slots below, name: "Identify each risk to a goal of the whole business"
// Ours, printed from the slots below, definition: "Identify each risk to a goal of the whole business, so that what could harm a goal of the whole business is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record, the incident record, the audit finding record and the exercise record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the risk policy is accepted, a quarter ends and the quarterly risk review is due, an incident names a new risk, an audit finding names a new risk or an exercise names a new risk. It reads the goal, constraints, incident, audit finding and exercise records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_2_1: Element = {
  id: "11.1.2.1", level: 4, parent: E11_1_2,
  pcf_id: 16446,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.53), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "a goal of the whole business" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: Incident }, { record: AuditFinding }, { record: Exercise }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Incident, place: "inside" },
    { record: AuditFinding, place: "inside" },
    { record: Exercise, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16447, name: "Assess risks to determine which to mitigate"
// APQC PCF 8.0, element 16447, definition: "Identifying options/actions to enhance opportunities and reduce threats. Recognize the root reasons of the identified risks."
// Ours, printed from the slots below, name: "Make the decision about which risks to the business to reduce"
// Ours, printed from the slots below, definition: "Make the decision about which risks to the business to reduce, so that the choice about which risks to the business to reduce is made once, by the one who may make it, for reasons that can be read later. The question is stated by the risk record. What could be chosen is stated by the risk record. The options are judged by the risk tolerance decision and the policy record. What is known about each option is stated by expected loss, which activity 11.1.2.2 computes and the money summary record. Who may decide is stated by the decision rights record. What follows from it is stated by the risk treatment decision and the risk record. It starts when the risk policy is accepted, a quarter ends and the quarterly risk review is due, an incident names a new risk, an audit finding names a new risk or an exercise names a new risk. It reads the risk, policy and money summary records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record. It records the risk treatment decision. It computes expected loss."
export const e11_1_2_2: Element = {
  id: "11.1.2.2", level: 4, parent: E11_1_2,
  pcf_id: 16447,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RiskTreatmentDecision, words: "which risks to the business to reduce" }, {
    question: proposed({ record: Risk }, TEMPLATE_DRAFT),
    options: proposed({ record: Risk }, TEMPLATE_DRAFT),
    criteria: proposed([{ decision: RiskToleranceDecision }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: ExpectedLossComputation, from: E11_1_2_2 }, { record: MoneySummary }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ decision: RiskTreatmentDecision }, { record: Risk }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance opportunities and reduce threats", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16448, name: "Develop risk mitigation and management strategy and integrate with existing performance management processes"
// APQC PCF 8.0, element 16448, definition: "Developing activities to improve opportunities and lessen threats. Specify the organization's objectives. Evolve strategies and policies to attain these objectives. Assign resources to project objectives."
// Ours, printed from the slots below, name: "Develop the plan for reducing the largest risks to the business"
// Ours, printed from the slots below, definition: "Develop the plan for reducing the largest risks to the business, so that those who work on reducing the largest risks to the business reach one result by a date, and each knows their part. The result it is meant to reach is stated by the risk treatment decision and an objective request that activity 11.1.2.3 raises. The work that gets there is stated by the risk record. Who does each part is stated by the risk record. By when each part is done is stated by nothing, because the risk record holds a review date and no date by which the treatment is done. The money and hours it may use are stated by nothing, because the risk record holds what the risk could cost and not what its treatment may spend. What it takes for granted is stated by the risk record. Whether it is on course is seen from risk treatment status, which activity 11.1.2.4 computes. It is approved only by the decision rights record. It starts when the risk treatment decision is taken. It reads the risk, risk treatment and goal records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record. It raises an objective request."
export const e11_1_2_3: Element = {
  id: "11.1.2.3", level: 4, parent: E11_1_2,
  pcf_id: 16448,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Risk, words: "reducing the largest risks to the business" }, {
    result: proposed([{ decision: RiskTreatmentDecision }, { request: ObjectiveRequest, raised_by: E11_1_2_3 }], TEMPLATE_DRAFT),
    work: proposed({ record: Risk }, TEMPLATE_DRAFT),
    who: proposed({ record: Risk }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the risk record holds a review date and no date by which the treatment is done" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the risk record holds what the risk could cost and not what its treatment may spend" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Risk }, TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16449, name: "Verify business unit and functional risk mitigation plans are implemented"
// APQC PCF 8.0, element 16449, definition: "Checking that the blueprint created for managing risk in individual business units and divisions is correctly effectuated. Validate the implementation of all activities geared to mitigate risks."
// Ours, printed from the slots below, name: "Make the assessment of each function's work to reduce its risks"
// Ours, printed from the slots below, definition: "Make the assessment of each function's work to reduce its risks, so that whether each function's work to reduce its risks is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the risk record and the risk treatment decision. The evidence is stated by the control record. What was found is stated by risk treatment status, which activity 11.1.2.4 computes. Who judges is stated by nothing, because code compares each treatment with its controls and no person judges it. What is done about it is stated by a control for a treatment request that activity 11.1.3.4 raises. It starts when the risk record is written. It reads the risk and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It computes risk treatment status."
export const e11_1_2_4: Element = {
  id: "11.1.2.4", level: 4, parent: E11_1_2,
  pcf_id: 16449,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "each function's work to reduce its risks" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed([{ record: Risk }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    found: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares each treatment with its controls and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ request: ControlForATreatmentRequest, raised_by: E11_1_3_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskTreatmentStatus, type: "computed", place: "inside", by: RiskTreatmentStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to mitigate risks", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16450, name: "Ensure risks and risk mitigation actions are monitored"
// APQC PCF 8.0, element 16450, definition: "Ensuring risk monitoring and mitigation activities. Monitor actions to enhance opportunities and reduce threats to project objectives."
// Ours, printed from the slots below, name: "Keep the schedule for looking again at each risk and its treatment"
// Ours, printed from the slots below, definition: "Keep the schedule for looking again at each risk and its treatment, so that everyone and everything looking again at each risk and its treatment needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the risk record. When each item starts and ends is stated by the risk record and risks due, which activity 11.1.2.5 computes. Who and what each item needs is stated by the risk record. What must come before what is stated by nothing, because reviews stand alone and no record puts one before another. What gives way when two collide is stated by nothing, because no record says which review gives way when two fall on the same day. An item is moved only by the risk record. It starts when the risk record is written. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It computes risks due."
export const e11_1_2_5: Element = {
  id: "11.1.2.5", level: 4, parent: E11_1_2,
  pcf_id: 16450,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Risk, words: "looking again at each risk and its treatment" }, {
    items: proposed({ record: Risk }, TEMPLATE_DRAFT),
    times: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
    uses: proposed({ record: Risk }, TEMPLATE_DRAFT),
    order: proposed({ none: "reviews stand alone and no record puts one before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which review gives way when two fall on the same day" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RisksDue, type: "computed", place: "inside", by: RisksDueComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16451, name: "Report on enterprise risk activities"
// APQC PCF 8.0, element 16451, definition: "Creating a report of activities to address hazard risks, liability torts, financial risks, operational risks, social trends, competition, etc."
// Ours, printed from the slots below, name: "Write the report on the work on risks to the business as a whole"
// Ours, printed from the slots below, definition: "Write the report on the work on risks to the business as a whole, so that its readers know how the work on risks to the business as a whole stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the risk treatment decision. The period it covers is stated by nothing, because the risk register document shows the risks as they stand and names no period. What it says is stated by the risk register document record. Its figures come from the risk record, expected loss, which activity 11.1.2.2 computes and risk treatment status, which activity 11.1.2.4 computes. When it is due is stated by nothing, because no record says when this part of the register is due. Who stands behind it is stated by the artifact record. It starts when the risk record is written, the expected loss record is written or the risk treatment status record is written. It reads the risk, expected loss and risk treatment status records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It compiles risk register document."
export const e11_1_2_6: Element = {
  id: "11.1.2.6", level: 4, parent: E11_1_2,
  pcf_id: 16451,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: RiskRegisterDocumentDocument, words: "the work on risks to the business as a whole" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    period: proposed({ none: "the risk register document shows the risks as they stand and names no period" }, TEMPLATE_DRAFT),
    content: proposed({ record: RiskRegisterDocumentDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }, { computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when this part of the register is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ExpectedLoss, place: "inside" },
    { record: RiskTreatmentStatus, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to address hazard risks", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16452, name: "Coordinate business unit and functional risk management activities"
// APQC PCF 8.0, element 16452, definition: "Coordinating risk management activities to improve opportunities and lessen threats. Specify the organization's objectives. Assign resources to project objectives."
// Ours, printed from the slots below, name: "Send each request for a function to review its own risks"
// Ours, printed from the slots below, definition: "Send each request for a function to review its own risks, so that whoever asks for a function to review its own risks gets a fair answer in time. Who asks is stated by a request to review function risks that activity 11.1.2.7 raises. What is asked is stated by a request to review function risks that activity 11.1.2.7 raises. What entitles them to it is stated by the policy record. Who may answer it is stated by the risk record. By when it is answered is stated by nothing, because a request holds the date it was raised and no date for its answer. The answer, and why, is stated by the risk record. It starts when the risk record is written. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It raises a request to review function risks."
export const e11_1_2_7: Element = {
  id: "11.1.2.7", level: 4, parent: E11_1_2,
  pcf_id: 16452,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ReviewFunctionRisksRequest, words: "a function to review its own risks" }, {
    asker: proposed({ request: ReviewFunctionRisksRequest, raised_by: E11_1_2_7 }, TEMPLATE_DRAFT),
    asked: proposed({ request: ReviewFunctionRisksRequest, raised_by: E11_1_2_7 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Risk }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request holds the date it was raised and no date for its answer" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ReviewFunctionRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16453, name: "Ensure that each business unit/function follows the enterprise risk management process"
// APQC PCF 8.0, element 16453, definition: "Checking each business unit's/function's options and activities to improve opportunities and lessen threats."
// Ours, printed from the slots below, name: "Make the assessment of each function's way of handling its risks"
// Ours, printed from the slots below, definition: "Make the assessment of each function's way of handling its risks, so that whether each function's way of handling its risks is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the policy record. The evidence is stated by the risk record. What was found is stated by risk process conformance, which activity 11.1.2.8 computes. Who judges is stated by nothing, because code compares each risk with the policy and no person judges it. What is done about it is stated by a request to review function risks that activity 11.1.2.7 raises. It starts when the risk record is written. It reads the risk and policy records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It computes risk process conformance."
export const e11_1_2_8: Element = {
  id: "11.1.2.8", level: 4, parent: E11_1_2,
  pcf_id: 16453,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.41), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "each function's way of handling its risks" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Risk }, TEMPLATE_DRAFT),
    found: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares each risk with the policy and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ request: ReviewFunctionRisksRequest, raised_by: E11_1_2_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskProcessConformance, type: "computed", place: "inside", by: RiskProcessConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and lessen threats", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16454, name: "Ensure that each business unit/function follows the enterprise risk reporting process"
// APQC PCF 8.0, element 16454, definition: "Checking the reporting process of each business unit's/function's options and activities to improve opportunities and lessen threats."
// Ours, printed from the slots below, name: "Make the assessment of each function's reporting of its risks"
// Ours, printed from the slots below, definition: "Make the assessment of each function's reporting of its risks, so that whether each function's reporting of its risks is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the policy record. The evidence is stated by the risk record. What was found is stated by risk process conformance, which activity 11.1.2.9 computes. Who judges is stated by nothing, because code compares each risk with the policy and no person judges it. What is done about it is stated by a request to review function risks that activity 11.1.2.7 raises. It starts when the risk record is written. It reads the risk and policy records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It computes risk process conformance."
export const e11_1_2_9: Element = {
  id: "11.1.2.9", level: 4, parent: E11_1_2,
  pcf_id: 16454,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "each function's reporting of its risks" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Risk }, TEMPLATE_DRAFT),
    found: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_9 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code compares each risk with the policy and no person judges it" }, TEMPLATE_DRAFT),
    next: proposed({ request: ReviewFunctionRisksRequest, raised_by: E11_1_2_7 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskProcessConformance, type: "computed", place: "inside", by: RiskProcessConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
