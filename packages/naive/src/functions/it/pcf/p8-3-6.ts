// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3, E8_3_1, E8_3_2, E8_3_3, E8_3_6, E8_3_6_1, E8_3_6_2, E8_3_6_3, E8_3_6_4, E8_3_6_5 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_1_5, E13_3_3, E13_8_10, E13_8_11 } from "../../capabilities/pcf/handles.ts";
import { E12_3_2 } from "../../external-relationships/pcf/handles.ts";
import { E9_8_3 } from "../../finance/pcf/handles.ts";
import { E11_1_2, E11_2_2, E11_3_1, E11_3_6, E11_4_5 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, InformationTemplate, IssueTemplate, ProjectTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItComplianceStatusComputation = owed("it-compliance-status", "computation", "a computation with no module yet");
const RiskReportingDecision = owed("risk-reporting", "decision", "a decision kind with no module yet", "risk reporting");
const ItComplianceStatus = owed("it-compliance-status", "record-type", "a derived record type with no module yet");
const ControlTestRequest = owed("control-test", "request", "a request kind with no module yet", "control test");
const CorrectiveActionRequest = owed("corrective-action", "request", "a request kind with no module yet", "corrective action");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const AuditorAsked = owed("auditor-asked", "trigger", "a request with no module yet", "an auditor asks");
const ControlTestDue = owed("control-test-due", "trigger", "a schedule with no module yet", "a control test falls due");

// APQC PCF 8.0, element 20743, name: "Conduct and analyze IT compliance assessments"
// APQC PCF 8.0, element 20743, definition: "Evaluate and analyze the IT environment for the compliance of industry regulations and government legislation. Ensure that IT capability and resources meet the set standards."
// Ours, printed from the slots below, name: "Carry out the assessment of IT's record of keeping to the rules"
// Ours, printed from the slots below, definition: "Carry out the assessment of IT's record of keeping to the rules, so that whether IT's record of keeping to the rules is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record, the permission record and the change request record. It is held against the obligation record and the control record. The evidence is stated by the control test record and the audit record. What was found is stated by it compliance status, which activity 8.3.6.3 computes. Who judges is stated by the control test record and the audit record. What is done about it is stated by a corrective action request that activity 8.3.6.4 raises. It starts when a control test falls due or an auditor asks. It reads the obligation, control, control test, audit, connection, permission and change request records. The IT agent performs it. It raises a control test request and a corrective action request. It computes it compliance status."
export const e8_3_6: Element = {
  id: "8.3.6", level: 3, parent: E8_3,
  pcf_id: 20743,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "IT's record of keeping to the rules" }, {
    of: proposed([{ record: Control }, { record: Permission }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    against: proposed([{ record: Obligation }, { record: Control }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ControlTest }, { record: Audit }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    by: proposed([{ record: ControlTest }, { record: Audit }], TEMPLATE_DRAFT),
    next: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation },
    { record: ControlTestRequest, type: "stored", place: "inside" },
    { record: CorrectiveActionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Audit, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ControlTestDue },
    { kind: "request", ref: AuditorAsked },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E9_8_3,"kind":"input"},{"to":E12_3_2,"kind":"input"},{"to":E13_3_3,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E8_3_3,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E11_4_5,"kind":"input"},{"to":E8_3_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20744, name: "Conduct projects to enhance IT compliance and remediate risk"
// APQC PCF 8.0, element 20744, definition: "Conducting projects in order to enhance set standards, established guidelines, and risk preventive measures for IT risk and resilience."
// Ours, printed from the slots below, name: "Carry out the project for putting a weak IT safeguard right"
// Ours, printed from the slots below, definition: "Carry out the project for putting a weak IT safeguard right, so that putting a weak IT safeguard right is finished once, on time, for what was agreed. What it makes is stated by a corrective action request that activity 8.3.6.1 raises. What is in it and out of it is stated by the corrective action record. When it starts and ends is stated by the corrective action record. The money and hours it may use are stated by nothing, because a corrective action names no money and no hours. Who works on it is stated by the corrective action record. What could stop it is stated by the risk record. The result is accepted only by the corrective action record. It starts when a control test falls due or an auditor asks. It reads the it compliance status, control and control test records. The IT agent performs it. It raises a corrective action request."
export const e8_3_6_1: Element = {
  id: "8.3.6.1", level: 4, parent: E8_3_6,
  pcf_id: 20744,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: CorrectiveAction, words: "putting a weak IT safeguard right" }, {
    result: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_1 }, TEMPLATE_DRAFT),
    scope: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    dates: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    cost: proposed({ none: "a corrective action names no money and no hours" }, TEMPLATE_DRAFT),
    people: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CorrectiveActionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItComplianceStatus, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance IT compliance and remediate risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20745, name: "Conduct IT compliance control auditing of internal and external services"
// APQC PCF 8.0, element 20745, definition: "Examine compliance control systems and tools implemented for internal and external IT services."
// Ours, printed from the slots below, name: "Carry out the assessment of the working of safeguards in in-house and bought-in IT services"
// Ours, printed from the slots below, definition: "Carry out the assessment of the working of safeguards in in-house and bought-in IT services, so that whether the working of safeguards in in-house and bought-in IT services is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record and the connection record. It is held against the obligation record. The evidence is stated by a control test request that activity 8.3.6.2 raises. What was found is stated by the control test record. Who judges is stated by the control test record. What is done about it is stated by a corrective action request that activity 8.3.6.4 raises. It starts when a control test falls due or an auditor asks. It reads the obligation, control, control test and connection records. The IT agent performs it. It raises a control test request."
export const e8_3_6_2: Element = {
  id: "8.3.6.2", level: 4, parent: E8_3_6,
  pcf_id: 20745,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ControlTest, words: "the working of safeguards in in-house and bought-in IT services" }, {
    of: proposed([{ record: Control }, { record: Connection }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ request: ControlTestRequest, raised_by: E8_3_6_2 }, TEMPLATE_DRAFT),
    found: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlTestRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20746, name: "Perform IT compliance reporting"
// APQC PCF 8.0, element 20746, definition: "Execute IT compliance reporting in order to review processes, standards, regulations, and laws are followed as laid out by the regulatory bodies."
// Ours, printed from the slots below, name: "Write the report on IT compliance with law and policy"
// Ours, printed from the slots below, definition: "Write the report on IT compliance with law and policy, so that its readers know how IT compliance with law and policy stands, and can trust the figures without asking again. Who reads it is stated by the risk reporting decision. What they decide with it is stated by the corrective action record. The period it covers is stated by nothing, because the status is worked out afresh when it is read, and covers no set period. What it says is stated by it compliance status, which activity 8.3.6.3 computes. Its figures come from the control record, the control test record and the change request record. When it is due is stated by the risk reporting decision. Who stands behind it is stated by the risk reporting decision. It starts when a control test falls due or an auditor asks. It reads the obligation, control, control test, connection, permission and change request records. The IT agent performs it. It computes it compliance status."
export const e8_3_6_3: Element = {
  id: "8.3.6.3", level: 4, parent: E8_3_6,
  pcf_id: 20746,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Obligation, words: "IT compliance with law and policy" }, {
    readers: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    decides: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    period: proposed({ none: "the status is worked out afresh when it is read, and covers no set period" }, TEMPLATE_DRAFT),
    content: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { record: ControlTest }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    due: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    signed_by: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Permission, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20747, name: "Identify and escalate IT compliance issues and remediation requirements"
// APQC PCF 8.0, element 20747, definition: "Identify and escalate issues related to IT compliance to ensure that corrective measures are taken."
// Ours, printed from the slots below, name: "Raise each issue with an IT rule that was not kept"
// Ours, printed from the slots below, definition: "Raise each issue with an IT rule that was not kept, so that what has gone wrong with an IT rule that was not kept is put right, and does not come back. What went wrong is stated by the control test record and it compliance status, which activity 8.3.6.3 computes. Whom it harms, and how badly, is stated by the audit finding record. Why it happened is stated by the corrective action record. What puts it right is stated by a corrective action request that activity 8.3.6.4 raises. Who answers for it is stated by the corrective action record. That it is over is shown by the corrective action record. It starts when the it compliance status record is written. It reads the it compliance status, obligation and control test records. The IT agent performs it. It raises a corrective action request."
export const e8_3_6_4: Element = {
  id: "8.3.6.4", level: 4, parent: E8_3_6,
  pcf_id: 20747,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IssueTemplate, { of: ControlTest, words: "an IT rule that was not kept" }, {
    what: proposed([{ record: ControlTest }, { computed: ItComplianceStatusComputation, from: E8_3_6_3 }], TEMPLATE_DRAFT),
    harmed: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
    cause: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    fix: proposed({ request: CorrectiveActionRequest, raised_by: E8_3_6_4 }, TEMPLATE_DRAFT),
    owner: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    closed_when: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CorrectiveActionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItComplianceStatus, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that corrective measures are taken", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20748, name: "Support external audits and reports"
// APQC PCF 8.0, element 20748, definition: "Supporting audits and reports through external resources. This process requires the organization to follow all the regulations set forth by external auditors."
// Ours, printed from the slots below, name: "Gather the information about company systems that an outside auditor asks for"
// Ours, printed from the slots below, definition: "Gather the information about company systems that an outside auditor asks for, so that anyone who may see it can rely on what is on record about company systems that an outside auditor asks for. What it says is stated by it compliance status, which activity 8.3.6.5 computes. Where it comes from is stated by the control record and the control test record. What it is used for is stated by the audit record. That it is right is shown by the control test record. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when a control test falls due or an auditor asks. It reads the audit, obligation, control and control test records. The IT agent performs it. It computes it compliance status."
export const e8_3_6_5: Element = {
  id: "8.3.6.5", level: 4, parent: E8_3_6,
  pcf_id: 20748,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Audit, words: "company systems that an outside auditor asks for" }, {
    holds: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_5 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Control }, { record: ControlTest }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Audit }, TEMPLATE_DRAFT),
    correct: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItComplianceStatus, type: "computed", place: "inside", by: ItComplianceStatusComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Audit, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
