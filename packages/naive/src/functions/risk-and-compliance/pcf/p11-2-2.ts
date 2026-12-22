// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_2, E11_2_2, E11_2_2_4, E11_2_2_6, E11_2_2_7 } from "./handles.ts";
import { E13_6_5 } from "../../capabilities/pcf/handles.ts";
import { E8_5_3 } from "../../it/pcf/handles.ts";
import { E3_2_2, E3_2_6, E3_3_3, E3_3_4, E3_3_7, E3_5_6, E3_5_7, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_4, E2_2_2, E2_3_1 } from "../../products/pcf/handles.ts";
import { E1_2_8 } from "../../strategy/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, BusinessEnvironment, ControlTemplate, MetricTemplate, ObligationTemplate, PolicyTemplate, ProcessTemplate, RelationshipTemplate, ReportTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { LegalMatter } from "../../../records/types/legal-matter.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { Permit } from "../../../records/types/permit.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CompliancePositionComputation = owed("compliance-position", "computation", "a computation with no module yet");
const ComplianceScorecardComputation = owed("compliance-scorecard", "computation", "a computation with no module yet");
const ObligationsDueComputation = owed("obligations-due", "computation", "a computation with no module yet");
const ComplianceCalendarDocumentDocument = owed("compliance-calendar-document", "document-kind", "a document kind with no module yet", "compliance calendar document");
const CompliancePosition = owed("compliance-position", "record-type", "a derived record type with no module yet");
const ComplianceScorecard = owed("compliance-scorecard", "record-type", "a derived record type with no module yet");
const ConstraintRegister = owed("constraint-register", "record-type", "the function views name it; its schema is not built");
const ObligationsDue = owed("obligations-due", "record-type", "a derived record type with no module yet");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const PayFeeRequest = owed("pay-fee", "request", "a request kind with no module yet", "pay fee");
const ReflectAnObligationInAPolicyRequest = owed("reflect-an-obligation-in-a-policy", "request", "a request kind with no module yet", "reflect an obligation in a policy");
const RegulatorRelationshipRequest = owed("regulator-relationship", "request", "a request kind with no module yet", "regulator relationship");
const TightenConnectionRequest = owed("tighten-connection", "request", "a request kind with no module yet", "tighten connection");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const AuthorityNoticeArrived = owed("authority-notice-arrived", "trigger", "an event with no module yet", "a notice from an authority arrives");
const EquityGrantAdded = owed("equity-grant-added", "trigger", "an event with no module yet", "a new equity grant is added");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const LeaseAdded = owed("lease-added", "trigger", "an event with no module yet", "a new lease is added");
const PermitAdded = owed("permit-added", "trigger", "an event with no module yet", "a new permit is added");
const TaxRegistrationAdded = owed("tax-registration-added", "trigger", "an event with no module yet", "a new tax registration is added");
const WeeklyComplianceCheckDue = owed("weekly-compliance-check-due", "trigger", "a schedule with no module yet", "the weekly compliance check is due");

// APQC PCF 8.0, element 16463, name: "Manage regulatory compliance"
// APQC PCF 8.0, element 16463, definition: "Obeying laws, guidelines, strategies, and stipulations related to the business."
// Ours, printed from the slots below, name: "Manage the obligations on work the law regulates"
// Ours, printed from the slots below, definition: "Manage the obligations on work the law regulates, so that the business does what it must about work the law regulates, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record and obligations due, which activity 11.2.2.6 computes. That it was kept is shown by the obligation record, the filing record and the control test record. What follows when it is not kept is stated by the obligation record and the authority notice record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the ownership, lease, permit, tax registration, legal matter, policy, control, constraint register, publication policy and relationship records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the obligation, control, policy, control test, audit finding, filing and authority notice records. It raises a request to tighten connection, a request to pay fee, a regulator relationship request and a request to reflect an obligation in a policy. It computes compliance position, obligations due and compliance scorecard. It compiles compliance calendar document."
export const e11_2_2: Element = {
  id: "11.2.2", level: 3, parent: E11_2,
  pcf_id: 16463,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "work the law regulates" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed([{ record: Obligation }, { computed: ObligationsDueComputation, from: E11_2_2_6 }], TEMPLATE_DRAFT),
    shown: proposed([{ record: Obligation }, { record: Filing }, { record: ControlTest }], TEMPLATE_DRAFT),
    broken: proposed([{ record: Obligation }, { record: AuthorityNotice }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Obligation, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ControlTest, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
    { record: Filing, type: "stored", place: "inside" },
    { record: AuthorityNotice, type: "stored", place: "inside" },
    { record: CompliancePosition, type: "computed", place: "inside", by: CompliancePositionComputation },
    { record: ObligationsDue, type: "computed", place: "inside", by: ObligationsDueComputation },
    { record: ComplianceScorecard, type: "computed", place: "inside", by: ComplianceScorecardComputation },
    { record: ComplianceCalendarDocumentDocument, type: "compiled", place: "inside" },
    { record: TightenConnectionRequest, type: "stored", place: "inside" },
    { record: PayFeeRequest, type: "stored", place: "inside" },
    { record: RegulatorRelationshipRequest, type: "stored", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Ownership, place: "inside" },
    { record: Lease, place: "inside" },
    { record: Permit, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: ConstraintRegister, place: "inside" },
    { record: PublicationPolicy, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: WeeklyComplianceCheckDue },
    { kind: "event", ref: LeaseAdded },
    { kind: "event", ref: EquityGrantAdded },
    { kind: "event", ref: PermitAdded },
    { kind: "event", ref: TaxRegistrationAdded },
    { kind: "event", ref: AuthorityNoticeArrived },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E1_2_8,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_2_2,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E3_2_2,"kind":"control"},{"to":E3_2_6,"kind":"control"},{"to":E3_3_3,"kind":"control"},{"to":E3_3_4,"kind":"control"},{"to":E3_3_7,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 16464, name: "Develop regulatory compliance procedures"
// APQC PCF 8.0, element 16464, definition: "Developing procedures and methodologies to comply with relevant laws and regulations of an organization's obedience to laws, guidelines, strategies and stipulations related to business."
// Ours, printed from the slots below, name: "Develop the process for meeting a legal duty"
// Ours, printed from the slots below, definition: "Develop the process for meeting a legal duty, so that meeting a legal duty comes out the same way each time, whoever does the work. What starts it is stated by the obligation record and obligations due, which activity 11.2.2.6 computes. What it takes in is stated by the obligation record and the policy record. The steps are stated by nothing, because a procedure is kept as a control, which holds what it is for and not its steps. The rules it is held to are stated by the obligation record and the policy record. What comes out is stated by the obligation record and the filing record. Whether it goes right is seen from the control test record. Who answers for it is stated by the obligation record and the control record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the obligation and policy records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the control record."
export const e11_2_2_1: Element = {
  id: "11.2.2.1", level: 4, parent: E11_2_2,
  pcf_id: 16464,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Obligation, words: "meeting a legal duty" }, {
    start: proposed([{ record: Obligation }, { computed: ObligationsDueComputation, from: E11_2_2_6 }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    steps: proposed({ none: "a procedure is kept as a control, which holds what it is for and not its steps" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
    watched: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    owner: proposed([{ record: Obligation }, { record: Control }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to comply with relevant laws and regulations of an organization 's obedience to laws , guidelines , strategies and stipulations related to business", DEFINITION_CUE, 0.73),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16465, name: "Identify applicable regulatory requirements"
// APQC PCF 8.0, element 16465, definition: "Determining the regulatory requirements that are most appropriate for the organization. Identify goals in order to follow the appropriate rules and regulations, guidelines, and strategies."
// Ours, printed from the slots below, name: "Identify the obligations on anything the business owns, rents or is licensed to do"
// Ours, printed from the slots below, definition: "Identify the obligations on anything the business owns, rents or is licensed to do, so that the business does what it must about anything the business owns, rents or is licensed to do, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record, the ownership record, the lease record, the permit record, the tax registration record and the legal matter record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record and the filing record. What follows when it is not kept is stated by the obligation record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the ownership, tax registration, permit, lease and legal matter records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the obligation record."
export const e11_2_2_2: Element = {
  id: "11.2.2.2", level: 4, parent: E11_2_2,
  pcf_id: 16465,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.58), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "anything the business owns, rents or is licensed to do" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { record: Ownership }, { record: Lease }, { record: Permit }, { record: TaxRegistration }, { record: LegalMatter }], TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Obligation, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Ownership, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: Permit, place: "inside" },
    { record: Lease, place: "inside" },
    { record: LegalMatter, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("follow the appropriate rules", DEFINITION_CUE, 0.82, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16466, name: "Monitor the regulatory environment for changing or emerging regulations"
// APQC PCF 8.0, element 16466, definition: "Analyzing and overseeing the regulatory environment in order to spot any changing or emerging regulations. This process element calls upon the organization to monitor the regulatory environment for any new statutes, policies, and enactments issued by the respective government authorities or those which have been updated."
// Ours, printed from the slots below, name: "Monitor the business environment in new and changed regulations"
// Ours, printed from the slots below, definition: "Monitor the business environment in new and changed regulations, so that the business sees what in new and changed regulations can help or hinder its objectives, early enough to act on it. The conditions now are stated by the obligation record. Which way each condition moves is stated by nothing, because no record says which way a law or a regulation is moving. What each could do to the business is stated by the obligation record. What shows that it is so is stated by the obligation record. What the business does about it is stated by the obligation record. When it is read again is stated by nothing, because no record says when the regulations are read again. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the obligation record. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the obligation record."
export const e11_2_2_3: Element = {
  id: "11.2.2.3", level: 4, parent: E11_2_2,
  pcf_id: 16466,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(BusinessEnvironment, { of: Obligation, words: "new and changed regulations" }, {
    conditions: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    direction: proposed({ none: "no record says which way a law or a regulation is moving" }, TEMPLATE_DRAFT),
    effect: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    answer: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    review: proposed({ none: "no record says when the regulations are read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Obligation, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Obligation, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16467, name: "Assess current compliance position and identify weaknesses or shortfalls therein"
// APQC PCF 8.0, element 16467, definition: "Evaluating current regulatory policies and regulations. Assess their performance. Make necessary changes."
// Ours, printed from the slots below, name: "Make the assessment of the business's standing with the law"
// Ours, printed from the slots below, definition: "Make the assessment of the business's standing with the law, so that whether the business's standing with the law is good enough is known from evidence, and something is done about it. What is looked at is stated by the obligation record, the policy record and the control record. It is held against the obligation record and the constraint register record. The evidence is stated by the control test record and the filing record. What was found is stated by compliance position, which activity 11.2.2.4 computes and the audit finding record. Who judges is stated by nothing, because code works out the position and no record names who judges it. What is done about it is stated by the audit finding record. It starts when the obligation record is written or the control record is written. It reads the obligation, policy, control, control test, filing and constraint register records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the audit finding record. It computes compliance position."
export const e11_2_2_4: Element = {
  id: "11.2.2.4", level: 4, parent: E11_2_2,
  pcf_id: 16467,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: CompliancePositionComputation, words: "the business's standing with the law" }, {
    of: proposed([{ record: Obligation }, { record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    against: proposed([{ record: Obligation }, { record: ConstraintRegister }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ControlTest }, { record: Filing }], TEMPLATE_DRAFT),
    found: proposed([{ computed: CompliancePositionComputation, from: E11_2_2_4 }, { record: AuditFinding }], TEMPLATE_DRAFT),
    by: proposed({ none: "code works out the position and no record names who judges it" }, TEMPLATE_DRAFT),
    next: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CompliancePosition, type: "computed", place: "inside", by: CompliancePositionComputation },
    { record: AuditFinding, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed","stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
    { record: Filing, place: "inside" },
    { record: ConstraintRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16468, name: "Implement missing or stronger regulatory compliance controls and policies"
// APQC PCF 8.0, element 16468, definition: "Assessing the current policies and policies. Implement missing and necessary changes environmental changes, political changes, technological changes, etc."
// Ours, printed from the slots below, name: "Strengthen the controls on work that falls short of the law"
// Ours, printed from the slots below, definition: "Strengthen the controls on work that falls short of the law, so that a mistake or a fraud in work that falls short of the law is stopped, or seen soon after. The risk it holds down is stated by the control record and the audit finding record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record. What follows when it fails is stated by the audit finding record and the corrective action record. Its other object is the policy on a legal duty no rule covers yet, so that every case of a legal duty no rule covers yet is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record and the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the audit finding record is written, the compliance position record is written or the obligation record is written. It reads the audit finding, compliance position, obligation, policy and control records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the control and policy records. It raises a request to reflect an obligation in a policy and a request to tighten connection."
export const e11_2_2_5: Element = {
  id: "11.2.2.5", level: 4, parent: E11_2_2,
  pcf_id: 16468,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("strengthen", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "work that falls short of the law" }, {
    risk: proposed([{ record: Control }, { record: AuditFinding }], TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    failed: proposed([{ record: AuditFinding }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "a legal duty no rule covers yet" }, {
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
      limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
      exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
      breach: proposed([{ record: AuditFinding }, { record: ControlTest }], TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      review: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
    { record: TightenConnectionRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AuditFinding, place: "inside" },
    { record: CompliancePosition, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16469, name: "Monitor and test regulatory compliance position and existing controls"
// APQC PCF 8.0, element 16469, definition: "Monitoring, appraising, and evaluating the compliance position of the organization in order to fine-tune for effective remediation. Track efforts for handling regulatory and compliance requirements necessitated by law. Test the robustness of internal frameworks, procedures, and approaches for dealing with these requirements, in order to clearly identify any necessary changes."
// Ours, printed from the slots below, name: "Make the assessment of each control that keeps the business within the law"
// Ours, printed from the slots below, definition: "Make the assessment of each control that keeps the business within the law, so that whether each control that keeps the business within the law is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against the control record and the obligation record. The evidence is stated by the control test record. What was found is stated by the control test record and the audit finding record. Who judges is stated by the control test record. What is done about it is stated by the audit finding record. Its other object is the obligations on whatever falls due soon, so that the business does what it must about whatever falls due soon, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by obligations due, which activity 11.2.2.6 computes. That it was kept is shown by the obligation record and the filing record. What follows when it is not kept is stated by the obligation record. It starts when the weekly compliance check is due. It reads the control and obligation records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It writes the control test and audit finding records. It computes obligations due."
export const e11_2_2_6: Element = {
  id: "11.2.2.6", level: 4, parent: E11_2_2,
  pcf_id: 16469,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "each control that keeps the business within the law" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed([{ record: Control }, { record: Obligation }], TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ObligationTemplate, { of: Obligation, words: "whatever falls due soon" }, {
      says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
      due: proposed({ computed: ObligationsDueComputation, from: E11_2_2_6 }, TEMPLATE_DRAFT),
      shown: proposed([{ record: Obligation }, { record: Filing }], TEMPLATE_DRAFT),
      broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ControlTest, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
    { record: ObligationsDue, type: "computed", place: "inside", by: ObligationsDueComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "schedule", ref: WeeklyComplianceCheckDue }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("fine - tune for effective remediation", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19595, name: "Compile and communicate compliance scorecard(s)"
// APQC PCF 8.0, element 19595, definition: "Creating a graphical representation of metrics in order to communicate the general health of the organization in relation to risk and compliancy."
// Ours, printed from the slots below, name: "Work out each metric of the business's compliance with the law"
// Ours, printed from the slots below, definition: "Work out each metric of the business's compliance with the law, so that how the business's compliance with the law is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the metric record, the obligation record and the control test record. It is worked out by compliance scorecard, which activity 11.2.2.7 computes. The latest reading is compliance scorecard, which activity 11.2.2.7 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the compliance position record is written or the control test record is written. It reads the compliance position and control test records. It is held to the publication policy and decision rights records. The risk and compliance agent performs it. It computes compliance scorecard."
export const e11_2_2_7: Element = {
  id: "11.2.2.7", level: 4, parent: E11_2_2,
  pcf_id: 19595,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: ComplianceScorecardComputation, words: "the business's compliance with the law" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Metric }, { record: Obligation }, { record: ControlTest }], TEMPLATE_DRAFT),
    calculation: proposed({ computed: ComplianceScorecardComputation, from: E11_2_2_7 }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ComplianceScorecardComputation, from: E11_2_2_7 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ComplianceScorecard, type: "computed", place: "inside", by: ComplianceScorecardComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompliancePosition, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("communicate the general health of the organization in relation to risk", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19596, name: "Compile and communicate internal and regulatory compliance reports"
// APQC PCF 8.0, element 19596, definition: "Submitting compliance reports to regulatory agencies. These reports can be made to environmental, securities, or human resources agencies as stipulated by the local governing body."
// Ours, printed from the slots below, name: "File the report on compliance with each authority's rules"
// Ours, printed from the slots below, definition: "File the report on compliance with each authority's rules, so that its readers know how compliance with each authority's rules stands, and can trust the figures without asking again. Who reads it is stated by the filing record. What they decide with it is stated by the authority notice record. The period it covers is stated by the filing record. What it says is stated by the filing record and the compliance calendar document record. Its figures come from the obligation record and obligations due, which activity 11.2.2.6 computes. When it is due is stated by the filing record. Who stands behind it is stated by the filing record. It starts when the obligation record is written or the obligations due record is written. It reads the obligation, obligations due and publication policy records. It is held to the publication policy and decision rights records. The founder performs it. It writes the filing record. It raises a request to pay fee. It compiles compliance calendar document."
export const e11_2_2_8: Element = {
  id: "11.2.2.8", level: 4, parent: E11_2_2,
  pcf_id: 19596,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("file", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Filing, words: "compliance with each authority's rules" }, {
    readers: proposed({ record: Filing }, TEMPLATE_DRAFT),
    decides: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
    period: proposed({ record: Filing }, TEMPLATE_DRAFT),
    content: proposed([{ record: Filing }, { record: ComplianceCalendarDocumentDocument }], TEMPLATE_DRAFT),
    source: proposed([{ record: Obligation }, { computed: ObligationsDueComputation, from: E11_2_2_6 }], TEMPLATE_DRAFT),
    due: proposed({ record: Filing }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Filing }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Filing, type: "stored", place: "inside" },
    { record: ComplianceCalendarDocumentDocument, type: "compiled", place: "inside" },
    { record: PayFeeRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: ObligationsDue, place: "inside" },
    { record: PublicationPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E11_2_2 },
    { ref: DecisionRights, source: E11_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16470, name: "Maintain relationships with regulators as appropriate"
// APQC PCF 8.0, element 16470, definition: "Developing and preserving relationships with the regulators, without compromising the legal basis of the relationship."
// Ours, printed from the slots below, name: "Maintain the relationship with each authority that regulates the business"
// Ours, printed from the slots below, definition: "Maintain the relationship with each authority that regulates the business, so that each authority that regulates the business and the business both keep getting what they stay for. The other side is stated by the authority notice record and the partner record. What the business gets from it is stated by the partner record. What the business owes them is stated by the obligation record and the authority notice record. Who speaks to them, and how often, is stated by the partner record and the authority notice record. What has passed between them is stated by the authority notice record and the filing record. How it stands now is seen from the authority notice record. It starts when the intake of a new business is finished, the weekly compliance check is due, a new lease is added, a new equity grant is added, a new permit is added, a new tax registration is added or a notice from an authority arrives. It reads the authority notice and relationship records. It is held to the publication policy and decision rights records. The founder performs it. It writes the authority notice record. It raises a regulator relationship request."
export const e11_2_2_9: Element = {
  id: "11.2.2.9", level: 4, parent: E11_2_2,
  pcf_id: 16470,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RelationshipTemplate, { of: AuthorityNotice, words: "each authority that regulates the business" }, {
    party: proposed([{ record: AuthorityNotice }, { record: Partner }], TEMPLATE_DRAFT),
    gives: proposed({ record: Partner }, TEMPLATE_DRAFT),
    owed: proposed([{ record: Obligation }, { record: AuthorityNotice }], TEMPLATE_DRAFT),
    contact: proposed([{ record: Partner }, { record: AuthorityNotice }], TEMPLATE_DRAFT),
    history: proposed([{ record: AuthorityNotice }, { record: Filing }], TEMPLATE_DRAFT),
    health: proposed({ record: AuthorityNotice }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AuthorityNotice, type: "stored", place: "inside" },
    { record: RegulatorRelationshipRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AuthorityNotice, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E11_2_2 },
    { ref: DecisionRights, source: E11_2_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
