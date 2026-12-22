// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E11_1, E11_1_1, E11_1_1_4, E11_1_1_5, E11_1_2_2, E11_1_2_5, E11_1_2_8 } from "./handles.ts";
import { E10_4_8, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E9_2_1, E9_7_4, E9_7_5, E9_7_6 } from "../../finance/pcf/handles.ts";
import { E8_6_1, E8_7_6 } from "../../it/pcf/handles.ts";
import { E2_1_1, E2_1_2, E2_1_4, E2_3_1 } from "../../products/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_2, E1_3_5 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate, DecisionTemplate, Governance, PolicyTemplate, ProcessTemplate, ReportTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { AuditFinding } from "../../../records/types/audit-finding.record.ts";
import { BoardMeeting } from "../../../records/types/board-meeting.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Exercise } from "../../../records/types/exercise.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExpectedLossComputation = owed("expected-loss", "computation", "a computation with no module yet");
const RiskProcessConformanceComputation = owed("risk-process-conformance", "computation", "a computation with no module yet");
const RisksDueComputation = owed("risks-due", "computation", "a computation with no module yet");
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const PolicyChangeDecision = owed("policy-change", "decision", "a decision kind with no module yet", "policy change");
const RiskToleranceDecision = owed("risk-tolerance", "decision", "a decision kind with no module yet", "risk tolerance");
const RiskTreatmentDecision = owed("risk-treatment", "decision", "a decision kind with no module yet", "risk treatment");
const RiskRegisterDocumentDocument = owed("risk-register-document", "document-kind", "a document kind with no module yet", "risk register document");
const AdoptRiskPolicyRequest = owed("adopt-risk-policy", "request", "a request kind with no module yet", "adopt risk policy");
const BoardAgendaRequest = owed("board-agenda", "request", "a request kind with no module yet", "board agenda");
const RiskToolRequest = owed("risk-tool", "request", "a request kind with no module yet", "risk tool");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const RiskPolicyReviewDue = owed("risk-policy-review-due", "trigger", "a schedule with no module yet", "the risk policy's review date arrives");

// APQC PCF 8.0, element 16439, name: "Establish the enterprise risk framework and policies"
// APQC PCF 8.0, element 16439, definition: "Creating an agenda for the rules and regulations of enterprise risk that deal with hazardous, financial, operational, and strategic risks. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Establish the governance of risk across the business"
// Ours, printed from the slots below, definition: "Establish the governance of risk across the business, so that decisions about risk across the business are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the risk tolerance decision and the risk treatment decision. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record. Whether the rules are kept is seen from risk process conformance, which activity 11.1.2.8 computes and risks due, which activity 11.1.2.5 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the policy change decision. Its other object is the policy on risk, so that every case of risk is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the risk tolerance decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from risk process conformance, which activity 11.1.2.8 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the goal, money summary, risk and decision rights records. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the policy record. It records the risk tolerance decision. It raises a board agenda request, a risk tool request and a request to adopt risk policy. It compiles risk register document."
export const e11_1_1: Element = {
  id: "11.1.1", level: 3, parent: E11_1,
  pcf_id: 16439,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Risk, words: "risk across the business" }, {
    decisions: proposed([{ decision: RiskToleranceDecision }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed([{ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: PolicyChangeDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(PolicyTemplate, { of: Policy, words: "risk" }, {
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
      limits: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
      exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
      breach: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      review: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: RiskToleranceDecision, type: "stored", place: "inside" },
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: BoardAgendaRequest, type: "stored", place: "inside" },
    { record: RiskToolRequest, type: "stored", place: "inside" },
    { record: AdoptRiskPolicyRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Risk, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "schedule", ref: RiskPolicyReviewDue },
    { kind: "event", ref: GoalChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E2_1_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E9_7_5,"kind":"control"},{"to":E9_7_6,"kind":"control"},{"to":E10_4_8,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E1_3_2,"kind":"control"},{"to":E1_3_5,"kind":"control"},{"to":E2_1_1,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_3_1,"kind":"control"}], PAIRWISE_ARROWS, 0.99),
};

// APQC PCF 8.0, element 16440, name: "Determine risk tolerance for organization"
// APQC PCF 8.0, element 16440, definition: "Recognizing the organization's tolerance for risk, given risk-return trade-offs for one or more anticipated and predictable consequences."
// Ours, printed from the slots below, name: "Make the decision about how much risk the business will accept"
// Ours, printed from the slots below, definition: "Make the decision about how much risk the business will accept, so that the choice about how much risk the business will accept is made once, by the one who may make it, for reasons that can be read later. The question is stated by the risk tolerance decision. What could be chosen is stated by the risk tolerance decision. The options are judged by the goal record. What is known about each option is stated by the money summary record and the goal record. Who may decide is stated by the decision rights record. What follows from it is stated by the policy record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the goal and money summary records. It is held to the decision rights record. The founder performs it. It writes the policy record. It records the risk tolerance decision."
export const e11_1_1_1: Element = {
  id: "11.1.1.1", level: 4, parent: E11_1_1,
  pcf_id: 16440,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: RiskToleranceDecision, words: "how much risk the business will accept" }, {
    question: proposed({ decision: RiskToleranceDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: RiskToleranceDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MoneySummary }, { record: Goal }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskToleranceDecision, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16441, name: "Develop and maintain enterprise risk policies and procedures"
// APQC PCF 8.0, element 16441, definition: "Establishing and maintaining the policies and procedures for managing risk. Create rules and regulations for enterprise risk dealing with hazardous, financial, operational, and strategic risks."
// Ours, printed from the slots below, name: "Write the policy on judging and treating risks"
// Ours, printed from the slots below, definition: "Write the policy on judging and treating risks, so that every case of judging and treating risks is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record and the risk tolerance decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from risk process conformance, which activity 11.1.2.8 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for handling a risk from first sight to an answer, so that handling a risk from first sight to an answer comes out the same way each time, whoever does the work. What starts it is stated by the incident record, the audit finding record, the exercise record and risks due, which activity 11.1.2.5 computes. What it takes in is stated by the goal record, the constraints record, the money summary record and the policy record. The steps are stated by the policy record. The rules it is held to are stated by the policy record and the risk tolerance decision. What comes out is stated by the risk record and the risk treatment decision. Whether it goes right is seen from risk process conformance, which activity 11.1.2.8 computes. Who answers for it is stated by the policy record. It starts when the risk tolerance decision is taken. It reads the policy, risk tolerance, goal and decision rights records. It is held to the decision rights record. The risk and compliance agent performs it. It writes the policy record."
export const e11_1_1_2: Element = {
  id: "11.1.1.2", level: 4, parent: E11_1_1,
  pcf_id: 16441,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "judging and treating risks" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Risk, words: "handling a risk from first sight to an answer" }, {
      start: proposed([{ record: Incident }, { record: AuditFinding }, { record: Exercise }, { computed: RisksDueComputation, from: E11_1_2_5 }], TEMPLATE_DRAFT),
      uses: proposed([{ record: Goal }, { record: Constraints }, { record: MoneySummary }, { record: Policy }], TEMPLATE_DRAFT),
      steps: proposed({ record: Policy }, TEMPLATE_DRAFT),
      rules: proposed([{ record: Policy }, { decision: RiskToleranceDecision }], TEMPLATE_DRAFT),
      result: proposed([{ record: Risk }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
      watched: proposed({ computed: RiskProcessConformanceComputation, from: E11_1_2_8 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: RiskToleranceDecision, place: "inside" },
    { record: Goal, place: "inside" },
    { record: DecisionRights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E11_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16442, name: "Identify and implement enterprise risk management tools"
// APQC PCF 8.0, element 16442, definition: "Recognizing and implementing tools for managing risk. Identify and apply enterprise risk management tools. Leverage methods and processes to manage risks and opportunities associated with business objectives."
// Ours, printed from the slots below, name: "Choose the system for keeping the list of risks"
// Ours, printed from the slots below, definition: "Choose the system for keeping the list of risks, so that those who rely on keeping the list of risks can count on it to work, and know what happens when it does not. What it does for its users is stated by the policy record. What it is made of is stated by the connection record. What it is connected to is stated by the connection record. Who uses it is stated by the connection record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the policy record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the policy record. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It writes the policy record. It raises a risk tool request."
export const e11_1_1_3: Element = {
  id: "11.1.1.3", level: 4, parent: E11_1_1,
  pcf_id: 16442,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Risk, words: "keeping the list of risks" }, {
    does: proposed({ record: Policy }, TEMPLATE_DRAFT),
    parts: proposed({ record: Connection }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Connection }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: RiskToolRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16443, name: "Coordinate the sharing of risk knowledge across the organization"
// APQC PCF 8.0, element 16443, definition: "Communicating the knowledge about risk within the organization. Identify operational risks. Share risk information within the organization."
// Ours, printed from the slots below, name: "Share the communication about the risk policy each function must take up"
// Ours, printed from the slots below, definition: "Share the communication about the risk policy each function must take up, so that the people the risk policy each function must take up matters to know what they need to know, in time to use it. Whom it is for is stated by a request to adopt risk policy that activity 11.1.1.4 raises. What it says is stated by the policy record. In whose name it is sent is stated by the policy record. Where and when it reaches them is stated by a request to adopt risk policy that activity 11.1.1.4 raises. What it changed is seen from a request to adopt risk policy that activity 11.1.1.4 raises. It goes out only once approved by the decision rights record. It starts when the policy record is written. It reads the policy record. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It raises a request to adopt risk policy."
export const e11_1_1_4: Element = {
  id: "11.1.1.4", level: 4, parent: E11_1_1,
  pcf_id: 16443,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Policy, words: "the risk policy each function must take up" }, {
    audience: proposed({ request: AdoptRiskPolicyRequest, raised_by: E11_1_1_4 }, TEMPLATE_DRAFT),
    message: proposed({ record: Policy }, TEMPLATE_DRAFT),
    sender: proposed({ record: Policy }, TEMPLATE_DRAFT),
    channel: proposed({ request: AdoptRiskPolicyRequest, raised_by: E11_1_1_4 }, TEMPLATE_DRAFT),
    effect: proposed({ request: AdoptRiskPolicyRequest, raised_by: E11_1_1_4 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AdoptRiskPolicyRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Policy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16444, name: "Prepare and report enterprise risk to executive management and board"
// APQC PCF 8.0, element 16444, definition: "Preparing and presenting reports about enterprise risk to the management of the organization. Create reports for management on hazard risks (e.g., property damage and liability torts), financial risks (e.g., currency and liquidity risks), and operational risks (e.g., product failure, customer satisfaction, social trends, and competition)."
// Ours, printed from the slots below, name: "Prepare the report on the risk the board answers for"
// Ours, printed from the slots below, definition: "Prepare the report on the risk the board answers for, so that its readers know how the risk the board answers for stands, and can trust the figures without asking again. Who reads it is stated by the board record. What they decide with it is stated by the risk tolerance decision and the risk treatment decision. The period it covers is stated by nothing, because the risk register document shows the risks as they stand and names no period. What it says is stated by the risk register document record. Its figures come from the risk record and expected loss, which activity 11.1.2.2 computes. When it is due is stated by a board agenda request that activity 11.1.1.5 raises and the board meeting record. Who stands behind it is stated by the artifact record. It starts when the intake of a new business is finished, the risk policy's review date arrives or a goal changes. It reads the risk record. It is held to the decision rights and venture phase records. The risk and compliance agent performs it. It raises a board agenda request. It compiles risk register document."
export const e11_1_1_5: Element = {
  id: "11.1.1.5", level: 4, parent: E11_1_1,
  pcf_id: 16444,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: RiskRegisterDocumentDocument, words: "the risk the board answers for" }, {
    readers: proposed({ record: Board }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: RiskToleranceDecision }, { decision: RiskTreatmentDecision }], TEMPLATE_DRAFT),
    period: proposed({ none: "the risk register document shows the risks as they stand and names no period" }, TEMPLATE_DRAFT),
    content: proposed({ record: RiskRegisterDocumentDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { computed: ExpectedLossComputation, from: E11_1_2_2 }], TEMPLATE_DRAFT),
    due: proposed([{ request: BoardAgendaRequest, raised_by: E11_1_1_5 }, { record: BoardMeeting }], TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskRegisterDocumentDocument, type: "compiled", place: "inside" },
    { record: BoardAgendaRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled","stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: RiskAndComplianceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
