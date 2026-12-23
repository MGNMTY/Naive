// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_5, E8_3_5_1, E8_3_5_4, E8_3_5_5, E8_3_5_6, E8_3_5_7, E8_3_8, E8_6_5 } from "./handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E9_8_2 } from "../../finance/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E5_3_3 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, Governance, PolicyTemplate, ProcessTemplate, ProgramTemplate } from "../../metamodel/head-nouns.ts";
import { AccessGrant } from "../../../records/types/access-grant.record.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItSecurityReviewComputation = owed("it-security-review", "computation", "a computation with no module yet");
const DataProtectionGovernanceDecision = owed("data-protection-governance", "decision", "a decision kind with no module yet", "data protection governance");
const ItSecurityReview = owed("it-security-review", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ConnectionAdded = owed("connection-added", "trigger", "an event with no module yet", "a connection is added");
const ItSecurityReviewDue = owed("it-security-review-due", "trigger", "a schedule with no module yet", "the IT security review falls due");
const ObligationAdded = owed("obligation-added", "trigger", "an event with no module yet", "an obligation is added");

// APQC PCF 8.0, element 20735, name: "Develop and manage IT security, privacy, and data protection"
// APQC PCF 8.0, element 20735, definition: "Creating and deploying an architecture for securing and ensuring the privacy of data flows throughout the organization. Develop and implement protocols and policies to protect IT and OT environments, aligned with global standards. Incorporate modern security paradigms, such as Zero Trust Architecture, to ensure the safe use of IT services and solutions."
// Ours, printed from the slots below, name: "Run the program for keeping company data secure and private"
// Ours, printed from the slots below, definition: "Run the program for keeping company data secure and private, so that the separate work on keeping company data secure and private adds up to one lasting benefit. The benefit it serves is stated by the data protection governance decision. The work it holds together is stated by the policy record and the control record. Who takes part is stated by the activity assignments record. The rules it runs by are stated by the policy record and the obligation record. The money it may use is stated by the budget record. Whether the benefit comes is seen from it security review, which activity 8.3.5.4 computes. It is changed or ended only by the decision rights record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the obligation, policy, control, access grant, permission, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It writes the policy record. It records the data protection governance decision. It computes it security review."
export const e8_3_5: Element = {
  id: "8.3.5", level: 3, parent: E8_3,
  pcf_id: 20735,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Policy, words: "keeping company data secure and private" }, {
    benefit: proposed({ decision: DataProtectionGovernanceDecision }, TEMPLATE_DRAFT),
    work: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    members: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation },
    { record: DataProtectionGovernanceDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ConnectionAdded },
    { kind: "schedule", ref: ItSecurityReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the safe use of IT services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E8_3_8,"kind":"control"},{"to":E9_8_2,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20736, name: "Assess IT regulatory and confidentiality requirements and policies"
// APQC PCF 8.0, element 20736, definition: "Evaluate principles or rules employed in controlling, directing, or managing IT services. Assessing requirements and policies related to confidentiality."
// Ours, printed from the slots below, name: "Carry out the assessment of the protection that written rules give to private information"
// Ours, printed from the slots below, definition: "Carry out the assessment of the protection that written rules give to private information, so that whether the protection that written rules give to private information is good enough is known from evidence, and something is done about it. What is looked at is stated by the policy record. It is held against the obligation record. The evidence is stated by the policy record and the obligation record. What was found is stated by it security review, which activity 8.3.5.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the policy record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the obligation and policy records. It is held to the decision rights record. The IT agent performs it. It computes it security review."
export const e8_3_5_1: Element = {
  id: "8.3.5.1", level: 4, parent: E8_3_5,
  pcf_id: 20736,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Policy, words: "the protection that written rules give to private information" }, {
    of: proposed({ record: Policy }, TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20737, name: "Create IT security, privacy, and data protection risk governance"
// APQC PCF 8.0, element 20737, definition: "Defining and managing organization's approach to governing IT security and ensuring the privacy of data flows throughout the organization. Establish and manage tools to support the governance process in order to avoid misuse of information and breach of organizational privacy."
// Ours, printed from the slots below, name: "Set up the governance of the protection of company data"
// Ours, printed from the slots below, definition: "Set up the governance of the protection of company data, so that decisions about the protection of company data are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the data protection governance decision. Who holds each decision is stated by the decision rights record. Each decision is held to the obligation record and the policy record. Whether the rules are kept is seen from it security review, which activity 8.3.5.4 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the it security review record is written. It reads the obligation, policy and it security review records. It is held to the decision rights record. The founder performs it. It records the data protection governance decision."
export const e8_3_5_2: Element = {
  id: "8.3.5.2", level: 4, parent: E8_3_5,
  pcf_id: 20737,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: DataProtectionGovernanceDecision, words: "the protection of company data" }, {
    decisions: proposed({ decision: DataProtectionGovernanceDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    watching: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataProtectionGovernanceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItSecurityReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("avoid misuse of information", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20738, name: "Define IT data security and privacy policies, standards, and procedures"
// APQC PCF 8.0, element 20738, definition: "Outlining and establishing policies, regulations, standards, and procedures for IT data security and privacy."
// Ours, printed from the slots below, name: "Write the policy on the handling of private and secret data"
// Ours, printed from the slots below, definition: "Write the policy on the handling of private and secret data, so that every case of the handling of private and secret data is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from it security review, which activity 8.3.5.4 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for handling private and secret data, so that handling private and secret data comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the data protection governance decision. What comes out is stated by the process record. Whether it goes right is seen from it security review, which activity 8.3.5.4 computes. Who answers for it is stated by the process record. It starts when the data protection governance decision is taken. It reads the obligation, policy and data protection governance records. It is held to the decision rights record. The IT agent performs it. It writes the policy record."
export const e8_3_5_3: Element = {
  id: "8.3.5.3", level: 4, parent: E8_3_5,
  pcf_id: 20738,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "the handling of private and secret data" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Process, words: "handling private and secret data" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed({ record: Process }, TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed([{ record: Policy }, { decision: DataProtectionGovernanceDecision }], TEMPLATE_DRAFT),
      result: proposed({ record: Process }, TEMPLATE_DRAFT),
      watched: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: DataProtectionGovernanceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20739, name: "Review and monitor physical and logical IT data security measures"
// APQC PCF 8.0, element 20739, definition: "Identifying, examining, and reviewing physical and logical IT data security measures such as hardware security (smart cards), cryptographic protocols, and access control."
// Ours, printed from the slots below, name: "Carry out the assessment of the protection that locks, codes and access rules give to data"
// Ours, printed from the slots below, definition: "Carry out the assessment of the protection that locks, codes and access rules give to data, so that whether the protection that locks, codes and access rules give to data is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against the policy record. The evidence is stated by the access grant record, the permission record and the connection record. What was found is stated by it security review, which activity 8.3.5.4 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the corrective action record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the control, permission, access grant, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It computes it security review."
export const e8_3_5_4: Element = {
  id: "8.3.5.4", level: 4, parent: E8_3_5,
  pcf_id: 20739,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the protection that locks, codes and access rules give to data" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: AccessGrant }, { record: Permission }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_4 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Permission, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20740, name: "Review and monitor application security controls"
// APQC PCF 8.0, element 20740, definition: "Identifying, examining, and reviewing security control for IT applications. Test, analyze, and implement security protocols in order to safeguard IT applications."
// Ours, printed from the slots below, name: "Carry out the assessment of the protection built into each application"
// Ours, printed from the slots below, definition: "Carry out the assessment of the protection built into each application, so that whether the protection built into each application is good enough is known from evidence, and something is done about it. What is looked at is stated by the configuration item record and the connection record. It is held against the control record. The evidence is stated by the permission record and the connection record. What was found is stated by it security review, which activity 8.3.5.5 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the corrective action record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the control, permission, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It computes it security review."
export const e8_3_5_5: Element = {
  id: "8.3.5.5", level: 4, parent: E8_3_5,
  pcf_id: 20740,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ConfigurationItem, words: "the protection built into each application" }, {
    of: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Permission }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("safeguard IT applications", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20741, name: "Review and monitor IT physical environment security controls"
// APQC PCF 8.0, element 20741, definition: "Identifying and examining security controls for physical environment of information technology such as business facilities, equipment, and resources."
// Ours, printed from the slots below, name: "Carry out the assessment of the safety of the rooms and equipment that company systems run on"
// Ours, printed from the slots below, definition: "Carry out the assessment of the safety of the rooms and equipment that company systems run on, so that whether the safety of the rooms and equipment that company systems run on is good enough is known from evidence, and something is done about it. What is looked at is stated by the access grant record and the configuration item record. It is held against the control record. The evidence is stated by the access grant record. What was found is stated by it security review, which activity 8.3.5.6 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the corrective action record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the control, access grant and configuration item records. It is held to the decision rights record. The IT agent performs it. It computes it security review."
export const e8_3_5_6: Element = {
  id: "8.3.5.6", level: 4, parent: E8_3_5,
  pcf_id: 20741,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.37), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: AccessGrant, words: "the safety of the rooms and equipment that company systems run on" }, {
    of: proposed([{ record: AccessGrant }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: AccessGrant }, TEMPLATE_DRAFT),
    found: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_6 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: AccessGrant, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20742, name: "Monitor/analyze network intrusion detection data and resolve threats"
// APQC PCF 8.0, element 20742, definition: "Monitoring and evaluating network intrusion detection for any malicious activity or policy violations. Identify the gaps in order to resolve threats and enhance existing network security."
// Ours, printed from the slots below, name: "Watch the controls on traffic into the company network"
// Ours, printed from the slots below, definition: "Watch the controls on traffic into the company network, so that a mistake or a fraud in traffic into the company network is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by it security review, which activity 8.3.5.7 computes. It is performed by nothing, because no record names the tool that watches the network. When it runs is stated by the control record. That it ran is shown by it security review, which activity 8.3.5.7 computes. What follows when it fails is stated by the incident record. It starts when an obligation is added, a connection is added or the IT security review falls due. It reads the connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It computes it security review."
export const e8_3_5_7: Element = {
  id: "8.3.5.7", level: 4, parent: E8_3_5,
  pcf_id: 20742,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Connection, words: "traffic into the company network" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_7 }, TEMPLATE_DRAFT),
    by: proposed({ none: "no record names the tool that watches the network" }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ computed: ItSecurityReviewComputation, from: E8_3_5_7 }, TEMPLATE_DRAFT),
    failed: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItSecurityReview, type: "computed", place: "inside", by: ItSecurityReviewComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
