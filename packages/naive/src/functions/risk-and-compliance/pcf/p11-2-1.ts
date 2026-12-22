// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_2, E11_2_1 } from "./handles.ts";
import { E9_2_1, E9_3_3, E9_6_1 } from "../../finance/pcf/handles.ts";
import { E7_7_2 } from "../../human-capital/pcf/handles.ts";
import { E8_3_8, E8_6_2, E8_6_5, E8_7_6 } from "../../it/pcf/handles.ts";
import { E3_5_2, E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2, E4_3_4 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, Governance, PolicyTemplate, ProcessTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const PolicyChangeDecision = owed("policy-change", "decision", "a decision kind with no module yet", "policy change");
const PrivacyPolicyDocumentDocument = owed("privacy-policy-document", "document-kind", "a document kind with no module yet", "privacy policy document");
const ControlsToolRequest = owed("controls-tool", "request", "a request kind with no module yet", "controls tool");
const ReflectAnObligationInAPolicyRequest = owed("reflect-an-obligation-in-a-policy", "request", "a request kind with no module yet", "reflect an obligation in a policy");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const InternalAuditDue = owed("internal-audit-due", "trigger", "a schedule with no module yet", "an internal audit is due");
const ObligationNeedsPolicy = owed("obligation-needs-policy", "trigger", "an event with no module yet", "a new obligation must be reflected in a policy");
const RiskPolicyAccepted = owed("risk-policy-accepted", "trigger", "an event with no module yet", "the risk policy is accepted");

// APQC PCF 8.0, element 17468, name: "Establish compliance framework and policies"
// APQC PCF 8.0, element 17468, definition: "Developing a set of procedures detailing an organization's progress in complying with established guidelines, provisions, and legislation."
// Ours, printed from the slots below, name: "Establish the governance of how the business keeps the law and its own rules"
// Ours, printed from the slots below, definition: "Establish the governance of how the business keeps the law and its own rules, so that decisions about how the business keeps the law and its own rules are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the policy change decision. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record and the obligation record. Whether the rules are kept is seen from the audit record and the control test record. A broken rule is answered by the corrective action record. The governance itself changes only by the policy change decision. Its other object is the policy on keeping the law, so that every case of keeping the law is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record and the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the risk policy is accepted, a new obligation must be reflected in a policy or an internal audit is due. It reads the risk, obligation and connection records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the policy, control, audit and audit finding records. It raises a controls tool request and a request to reflect an obligation in a policy. It compiles privacy policy document."
export const e11_2_1: Element = {
  id: "11.2.1", level: 3, parent: E11_2,
  pcf_id: 17468,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Policy, words: "how the business keeps the law and its own rules" }, {
    decisions: proposed({ decision: PolicyChangeDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: Obligation }], TEMPLATE_DRAFT),
    watching: proposed([{ record: Audit }, { record: ControlTest }], TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: PolicyChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "keeping the law" }, {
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
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: Audit, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
    { record: PrivacyPolicyDocumentDocument, type: "compiled", place: "inside" },
    { record: ControlsToolRequest, type: "stored", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RiskPolicyAccepted },
    { kind: "event", ref: ObligationNeedsPolicy },
    { kind: "schedule", ref: InternalAuditDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E4_3_4,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E7_7_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_3_3,"kind":"control"},{"to":E9_6_1,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 17469, name: "Develop enterprise compliance policies and procedures"
// APQC PCF 8.0, element 17469, definition: "Creating a standardized approach to ethics and compliance. Have a programmatic approach for compliance that focuses on the definite risks the organization faces."
// Ours, printed from the slots below, name: "Write the policy on keeping the law, acting honestly and guarding personal data"
// Ours, printed from the slots below, definition: "Write the policy on keeping the law, acting honestly and guarding personal data, so that every case of keeping the law, acting honestly and guarding personal data is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the audit finding record and the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for keeping to the business's own rules, so that keeping to the business's own rules comes out the same way each time, whoever does the work. What starts it is stated by nothing, because no record says what sets off the steps for following a rule. What it takes in is stated by the obligation record and the risk record. The steps are stated by nothing, because a policy holds its rules, and no record holds the steps for following them. The rules it is held to are stated by the policy record. What comes out is stated by the control record. Whether it goes right is seen from the control test record and the audit finding record. Who answers for it is stated by the policy record. It starts when the risk policy is accepted, a new obligation must be reflected in a policy or an internal audit is due. It reads the risk and obligation records. It is held to the decision rights record. The risk and compliance agent performs it. It writes the policy record. It raises a request to reflect an obligation in a policy. It compiles privacy policy document."
export const e11_2_1_1: Element = {
  id: "11.2.1.1", level: 4, parent: E11_2_1,
  pcf_id: 17469,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "keeping the law, acting honestly and guarding personal data" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed([{ record: AuditFinding }, { record: ControlTest }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Policy, words: "keeping to the business's own rules" }, {
      start: proposed({ none: "no record says what sets off the steps for following a rule" }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Obligation }, { record: Risk }], TEMPLATE_DRAFT),
      steps: proposed({ none: "a policy holds its rules, and no record holds the steps for following them" }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: Control }, TEMPLATE_DRAFT),
      watched: proposed([{ record: ControlTest }, { record: AuditFinding }], TEMPLATE_DRAFT),
      owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: PrivacyPolicyDocumentDocument, type: "compiled", place: "inside" },
    { record: ReflectAnObligationInAPolicyRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 17470, name: "Implement enterprise compliance activities"
// APQC PCF 8.0, element 17470, definition: "Implementing standardized for ethics and compliance. Have a programmatic approach, built from the top down, to enterprise compliance that focuses on the definite risks the organization faces."
// Ours, printed from the slots below, name: "Set up the controls on work the business's own policies cover"
// Ours, printed from the slots below, definition: "Set up the controls on work the business's own policies cover, so that a mistake or a fraud in work the business's own policies cover is stopped, or seen soon after. The risk it holds down is stated by the control record. What it checks or limits is stated by the control record and the policy record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record. What follows when it fails is stated by the audit finding record and the corrective action record. It starts when the policy record is written. It reads the policy record. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the control record."
export const e11_2_1_2: Element = {
  id: "11.2.1.2", level: 4, parent: E11_2_1,
  pcf_id: 17470,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "work the business's own policies cover" }, {
    risk: proposed({ record: Control }, TEMPLATE_DRAFT),
    check: proposed([{ record: Control }, { record: Policy }], TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    failed: proposed([{ record: AuditFinding }, { record: CorrectiveAction }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14133, name: "Manage internal audits"
// APQC PCF 8.0, element 14133, definition: "Managing accounts and prepare regular reports on financial performance."
// Ours, printed from the slots below, name: "Run the assessment of each rule and control the business set itself"
// Ours, printed from the slots below, definition: "Run the assessment of each rule and control the business set itself, so that whether each rule and control the business set itself is good enough is known from evidence, and something is done about it. What is looked at is stated by the audit record. It is held against the audit record and the policy record. The evidence is stated by the control record. What was found is stated by the audit finding record and the audit record. Who judges is stated by the audit record. What is done about it is stated by the audit finding record. It starts when the policy record is written or the control record is written. It reads the policy and control records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the audit and audit finding records."
export const e11_2_1_3: Element = {
  id: "11.2.1.3", level: 4, parent: E11_2_1,
  pcf_id: 14133,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Audit, words: "each rule and control the business set itself" }, {
    of: proposed({ record: Audit }, TEMPLATE_DRAFT),
    against: proposed([{ record: Audit }, { record: Policy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    found: proposed([{ record: AuditFinding }, { record: Audit }], TEMPLATE_DRAFT),
    by: proposed({ record: Audit }, TEMPLATE_DRAFT),
    next: proposed({ record: AuditFinding }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Audit, type: "stored", place: "inside" },
    { record: AuditFinding, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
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

// APQC PCF 8.0, element 14137, name: "Maintain controls-related technologies and tools"
// APQC PCF 8.0, element 14137, definition: "Managing technologies and tools related to the confidentiality, integrity, and availability of data in order to ensure the security of the organization's information. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Maintain the system for running and checking controls"
// Ours, printed from the slots below, definition: "Maintain the system for running and checking controls, so that those who rely on running and checking controls can count on it to work, and know what happens when it does not. What it does for its users is stated by the control record. What it is made of is stated by the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the control record and the connection record. How well it is working is seen from the connection record and the control test record. What happens when it fails is stated by the connection record. Who answers for it is stated by the control record. It starts when the risk policy is accepted, a new obligation must be reflected in a policy or an internal audit is due. It reads the control and connection records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the control record. It raises a controls tool request."
export const e11_2_1_4: Element = {
  id: "11.2.1.4", level: 4, parent: E11_2_1,
  pcf_id: 14137,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.66), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: Control, words: "running and checking controls" }, {
    does: proposed({ record: Control }, TEMPLATE_DRAFT),
    parts: proposed({ record: Connection }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed([{ record: Control }, { record: Connection }], TEMPLATE_DRAFT),
    state: proposed([{ record: Connection }, { record: ControlTest }], TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: ControlsToolRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Control, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the security of the organization 's information", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
