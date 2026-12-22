// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11, E11_1, E11_1_2, E11_1_2_2, E11_1_2_4, E11_1_3, E11_1_3_3, E11_1_3_5, E11_3_6, E11_4_1, E11_4_5 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_6_1 } from "../../finance/pcf/handles.ts";
import { E8_3_1 } from "../../it/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, ControlTemplate, PlanTemplate, ReportTemplate, RiskTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExpectedLossComputation = owed("expected-loss", "computation", "a computation with no module yet");
const RisksDueComputation = owed("risks-due", "computation", "a computation with no module yet");
const RiskTreatmentStatusComputation = owed("risk-treatment-status", "computation", "a computation with no module yet");
const RiskToleranceDecision = owed("risk-tolerance", "decision", "a decision kind with no module yet", "risk tolerance");
const RiskTreatmentDecision = owed("risk-treatment", "decision", "a decision kind with no module yet", "risk treatment");
const RiskRegisterDocumentDocument = owed("risk-register-document", "document-kind", "a document kind with no module yet", "risk register document");
const RisksDue = owed("risks-due", "record-type", "a derived record type with no module yet");
const ControlForATreatmentRequest = owed("control-for-a-treatment", "request", "a request kind with no module yet", "control for a treatment");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FunctionOwnerAskedForRiskReview = owed("function-owner-asked-for-risk-review", "trigger", "a request with no module yet", "a function's owner asks for its risks to be looked at");
const FunctionProcessChanged = owed("function-process-changed", "trigger", "an event with no module yet", "a function's processes change");
const FunctionRecordChanged = owed("function-record-changed", "trigger", "an event with no module yet", "a function's records change");
const RiskReviewDue = owed("risk-review-due", "trigger", "a schedule with no module yet", "a risk's review date falls due");

// APQC PCF 8.0, element 17462, name: "Manage business unit and function risk"
// APQC PCF 8.0, element 17462, definition: "Analyzing the threats a business unit/function faces to prioritize the controls it implements.."
// Ours, printed from the slots below, name: "Manage each risk to the work of a single function"
// Ours, printed from the slots below, definition: "Manage each risk to the work of a single function, so that what could harm the work of a single function is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk treatment decision, the risk record and the control record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record and risks due, which activity 11.1.3.5 computes. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the policy, process, money summary and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk and control records. It raises a control for a treatment request. It computes risks due. It compiles risk register document."
export const e11_1_3: Element = {
  id: "11.1.3", level: 3, parent: E11_1,
  pcf_id: 17462,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the work of a single function" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed([{ decision: RiskTreatmentDecision }, { record: Risk }, { record: Control }], TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to prioritize the controls it implements", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: proposed([{"to":E11_4_5,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E8_3_1,"kind":"input"},{"to":E11_1_2,"kind":"input"},{"to":E11_3_6,"kind":"input"},{"to":E11_4_1,"kind":"input"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16456, name: "Identify risks"
// APQC PCF 8.0, element 16456, definition: "Developing a timely and continuous process to identify activities that might hinder a project's goals."
// Ours, printed from the slots below, name: "Identify each risk to a function's own processes and records"
// Ours, printed from the slots below, definition: "Identify each risk to a function's own processes and records, so that what could harm a function's own processes and records is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the process record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_1: Element = {
  id: "11.1.3.1", level: 4, parent: E11_1_3,
  pcf_id: 16456,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "a function's own processes and records" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to identify activities that might hinder a project 's goals", DEFINITION_CUE, 0.72),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16457, name: "Assess risks using enterprise risk framework policies and procedures"
// APQC PCF 8.0, element 16457, definition: "Determining the possibility that a specified undesirable event will occur using established tools, implements, and frameworks. Use risk assessments to determine, for example, whether to undertake a particular venture, what rate of return a particular investment requires, and how to mitigate an activity's potential losses."
// Ours, printed from the slots below, name: "Make the assessment of each function's hold on its risks"
// Ours, printed from the slots below, definition: "Make the assessment of each function's hold on its risks, so that whether each function's hold on its risks is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the policy record and the risk tolerance decision. The evidence is stated by the risk record and the money summary record. What was found is stated by the risk record. Who judges is stated by nothing, because the risk record names who treats a risk and not who judged it. What is done about it is stated by the risk record. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the risk, policy and money summary records. It is held to the risk tolerance record. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_2: Element = {
  id: "11.1.3.2", level: 4, parent: E11_1_3,
  pcf_id: 16457,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "each function's hold on its risks" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Risk }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: Risk }, TEMPLATE_DRAFT),
    by: proposed({ none: "the risk record names who treats a risk and not who judged it" }, TEMPLATE_DRAFT),
    next: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: RiskToleranceDecision, source: E11_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16458, name: "Develop mitigation plans for risks"
// APQC PCF 8.0, element 16458, definition: "Developing possibilities and arrangements to improve opportunities and reduce deviations to project objectives."
// Ours, printed from the slots below, name: "Develop the plan for reducing the risks a function carries"
// Ours, printed from the slots below, definition: "Develop the plan for reducing the risks a function carries, so that those who work on reducing the risks a function carries reach one result by a date, and each knows their part. The result it is meant to reach is stated by the risk treatment decision. The work that gets there is stated by the risk record. Who does each part is stated by the risk record. By when each part is done is stated by nothing, because the risk record holds a review date and no date by which the treatment is done. The money and hours it may use are stated by nothing, because the risk record holds what the risk could cost and not what its treatment may spend. What it takes for granted is stated by the risk record. Whether it is on course is seen from risk treatment status, which activity 11.1.2.4 computes. It is approved only by the decision rights record. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_3: Element = {
  id: "11.1.3.3", level: 4, parent: E11_1_3,
  pcf_id: 16458,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Risk, words: "reducing the risks a function carries" }, {
    result: proposed({ decision: RiskTreatmentDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Risk }, TEMPLATE_DRAFT),
    who: proposed({ record: Risk }, TEMPLATE_DRAFT),
    dates: proposed({ none: "the risk record holds a review date and no date by which the treatment is done" }, TEMPLATE_DRAFT),
    cost: proposed({ none: "the risk record holds what the risk could cost and not what its treatment may spend" }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: Risk }, TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([
    { ref: RiskToleranceDecision, source: E11_1_3 },
    { ref: DecisionRights, source: E11_1_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve opportunities and reduce deviations to project objectives", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18129, name: "Assess adequacy of insurance coverage"
// APQC PCF 8.0, element 18129, definition: "Evaluating the changing needs for insurance coverage. Research available insurance providers and offerings."
// Ours, printed from the slots below, name: "Make the assessment of the insurance the business holds"
// Ours, printed from the slots below, definition: "Make the assessment of the insurance the business holds, so that whether the insurance the business holds is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the risk record and the lease record. The evidence is stated by nothing, because no record holds an insurance policy and what it covers. What was found is stated by the risk record. Who judges is stated by the decision rights record. What is done about it is stated by the risk record and the risk treatment decision. It starts when a function's processes change, a function's records change, a function's owner asks for its risks to be looked at or a risk's review date falls due. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_3_1: Element = {
  id: "11.1.3.3.1", level: 5, parent: E11_1_3_3,
  pcf_id: 18129,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "the insurance the business holds" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed([{ record: Risk }, { record: Lease }], TEMPLATE_DRAFT),
    evidence: proposed({ none: "no record holds an insurance policy and what it covers" }, TEMPLATE_DRAFT),
    found: proposed({ record: Risk }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed([{ record: Risk }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16459, name: "Implement mitigation plans for risks"
// APQC PCF 8.0, element 16459, definition: "Executing mitigation plans to improve opportunities and reduce deviations to project objectives."
// Ours, printed from the slots below, name: "Set up the controls on the work a function's risk could harm"
// Ours, printed from the slots below, definition: "Set up the controls on the work a function's risk could harm, so that a mistake or a fraud in the work a function's risk could harm is stopped, or seen soon after. The risk it holds down is stated by the control record and the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record. What follows when it fails is stated by the audit finding record and the corrective action record. It starts when the risk record is written. It reads the risk and control records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the control record. It raises a control for a treatment request."
export const e11_1_3_4: Element = {
  id: "11.1.3.4", level: 4, parent: E11_1_3,
  pcf_id: 16459,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "the work a function's risk could harm" }, {
    risk: proposed([{ record: Control }, { record: Risk }], TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    failed: proposed([{ record: AuditFinding }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: ControlForATreatmentRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16460, name: "Monitor risks"
// APQC PCF 8.0, element 16460, definition: "Identifying, examining, and recognizing/justifying any improbability in investment decision making."
// Ours, printed from the slots below, name: "Monitor each risk to a function between one review and the next"
// Ours, printed from the slots below, definition: "Monitor each risk to a function between one review and the next, so that what could harm a function between one review and the next is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record and expected loss, which activity 11.1.2.2 computes. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record and risks due, which activity 11.1.3.5 computes. It starts when the risk record is written. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It computes risks due."
export const e11_1_3_5: Element = {
  id: "11.1.3.5", level: 4, parent: E11_1_3,
  pcf_id: 16460,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "a function between one review and the next" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed([{ record: Risk }, { computed: RisksDueComputation, from: E11_1_3_5 }], TEMPLATE_DRAFT),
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

// APQC PCF 8.0, element 16461, name: "Analyze risk activities and update plans"
// APQC PCF 8.0, element 16461, definition: "Examining the impact of risk activities in order to update the existing scheme of risk management. Analyze and substantiate the potential for adverse consequences to occur. Consider the risks associated with the activity and the methods available to manage those risks."
// Ours, printed from the slots below, name: "Make each change to a function's plan for a risk"
// Ours, printed from the slots below, definition: "Make each change to a function's plan for a risk, so that a function's plan for a risk is altered on purpose, and what depended on the old way still works. What is altered is stated by the risk record. Why it is made is stated by risks due, which activity 11.1.3.5 computes and the risk record. Whom and what it touches is stated by the risk record. What could go wrong is stated by the risk record. How it is undone is stated by nothing, because no record says how a changed plan for a risk is put back. It is approved only by the decision rights record. That it took hold is shown by risk treatment status, which activity 11.1.2.4 computes. It starts when the risks due record is written. It reads the risk and risks due records. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It writes the risk record."
export const e11_1_3_6: Element = {
  id: "11.1.3.6", level: 4, parent: E11_1_3,
  pcf_id: 16461,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Risk, words: "a function's plan for a risk" }, {
    from_to: proposed({ record: Risk }, TEMPLATE_DRAFT),
    reason: proposed([{ computed: RisksDueComputation, from: E11_1_3_5 }, { record: Risk }], TEMPLATE_DRAFT),
    touches: proposed({ record: Risk }, TEMPLATE_DRAFT),
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a changed plan for a risk is put back" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: RiskTreatmentStatusComputation, from: E11_1_2_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Risk, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: RisksDue, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage those risks", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16462, name: "Report on risk activities"
// APQC PCF 8.0, element 16462, definition: "Creating reports on risk activities, and communicating them to management. Prepare reports on the potential for adverse safety consequences."
// Ours, printed from the slots below, name: "Write the report on each function's work on its own risks"
// Ours, printed from the slots below, definition: "Write the report on each function's work on its own risks, so that its readers know how each function's work on its own risks stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by the risk treatment decision. The period it covers is stated by nothing, because the risk register document shows the risks as they stand and names no period. What it says is stated by the risk register document record. Its figures come from the risk record, expected loss, which activity 11.1.2.2 computes and risk treatment status, which activity 11.1.2.4 computes. When it is due is stated by nothing, because no record says when this part of the register is due. Who stands behind it is stated by the artifact record. It starts when the risk record is written. It reads the risk record. It is held to the risk tolerance and decision rights records. The risk and compliance agent performs it. It compiles risk register document."
export const e11_1_3_7: Element = {
  id: "11.1.3.7", level: 4, parent: E11_1_3,
  pcf_id: 16462,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: RiskRegisterDocumentDocument, words: "each function's work on its own risks" }, {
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
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
