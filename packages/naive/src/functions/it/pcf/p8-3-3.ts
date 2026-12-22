// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_3, E8_3_3, E8_3_3_1, E8_3_3_2, E8_3_3_5, E8_3_3_8, E8_3_3_9, E8_3_3_10, E8_3_8, E8_5_3, E8_6_1, E8_6_2, E8_6_5, E8_7_6, E8_7_7, E8_7_8 } from "./handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E2_1_4, E2_3_1, E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_2, E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, PolicyTemplate, ProcessTemplate, ReportTemplate, RequirementTemplate, RiskTemplate, TrainingTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItThreatAssessmentComputation = owed("it-threat-assessment", "computation", "a computation with no module yet");
const LearningEvaluationComputation = owed("learning-evaluation", "computation", "a computation with no module yet");
const ItRiskToleranceDecision = owed("it-risk-tolerance", "decision", "a decision kind with no module yet", "IT risk tolerance");
const RiskReportingDecision = owed("risk-reporting", "decision", "a decision kind with no module yet", "risk reporting");
const ItThreatAssessment = owed("it-threat-assessment", "record-type", "a derived record type with no module yet");
const TrainingRequest = owed("training", "request", "a request kind with no module yet", "training");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ConnectionAdded = owed("connection-added", "trigger", "an event with no module yet", "a connection is added");
const ObligationAdded = owed("obligation-added", "trigger", "an event with no module yet", "an obligation is added");
const QuarterlyReviewDue = owed("quarterly-review-due", "trigger", "a schedule with no module yet", "the quarterly review falls due");
const ThreatIdentified = owed("threat-identified", "trigger", "an event with no module yet", "a new threat is identified");

// APQC PCF 8.0, element 20721, name: "Control IT risk, compliance, and security"
// APQC PCF 8.0, element 20721, definition: "Ensuring effective control over IT and cybersecurity risks, compliance obligations, and security measures. Formulate and execute guidelines in line with regulatory bodies and organizational security objectives. Implement proactive measures such as threat intelligence, vulnerability management, and OT-specific controls to safeguard the organization’s IT and OT environments. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)."
// Ours, printed from the slots below, name: "Run the controls on the use of company systems and data"
// Ours, printed from the slots below, definition: "Run the controls on the use of company systems and data, so that a mistake or a fraud in the use of company systems and data is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record and the control test record. What follows when it fails is stated by the corrective action record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the obligation, risk, policy, control, connection, configuration item and permission records. It is held to the decision rights record. The IT agent performs it. It writes the policy and control records. It records the risk reporting decision. It raises a training request. It computes it threat assessment."
export const e8_3_3: Element = {
  id: "8.3.3", level: 3, parent: E8_3,
  pcf_id: 20721,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.57), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Control, words: "the use of company systems and data" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Control }, { record: ControlTest }], TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation },
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: RiskReportingDecision, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ThreatIdentified },
    { kind: "event", ref: ConnectionAdded },
    { kind: "schedule", ref: QuarterlyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E8_3_8,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E8_6_1,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_7,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 20722, name: "Evaluate enterprise regulatory and compliance obligations"
// APQC PCF 8.0, element 20722, definition: "Evaluation of dynamic, strategic, and integrated approach to manage regulatory requirements and compliance obligations."
// Ours, printed from the slots below, name: "Carry out the assessment of the way company systems meet the business's legal duties"
// Ours, printed from the slots below, definition: "Carry out the assessment of the way company systems meet the business's legal duties, so that whether the way company systems meet the business's legal duties is good enough is known from evidence, and something is done about it. What is looked at is stated by the policy record and the configuration item record. It is held against the obligation record. The evidence is stated by the obligation record. What was found is stated by it threat assessment, which activity 8.3.3.1 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the control record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the obligation and policy records. It is held to the decision rights record. The IT agent performs it. It computes it threat assessment."
export const e8_3_3_1: Element = {
  id: "8.3.3.1", level: 4, parent: E8_3_3,
  pcf_id: 20722,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.54), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Obligation, words: "the way company systems meet the business's legal duties" }, {
    of: proposed([{ record: Policy }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    found: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_1 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage regulatory requirements and compliance obligations", DEFINITION_CUE, 0.86, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20723, name: "Analyze IT security threat impact"
// APQC PCF 8.0, element 20723, definition: "Analyzing the impact of threats to critical IT assets across different departments and functions in the organization in terms of quantifiable results."
// Ours, printed from the slots below, name: "Measure each risk to critical company systems under attack"
// Ours, printed from the slots below, definition: "Measure each risk to critical company systems under attack, so that what could harm critical company systems under attack is answered before it happens. What could happen is stated by the risk record. What would cause it is stated by the connection record and the configuration item record. Its likelihood is stated by the risk record. What it would do is stated by it threat assessment, which activity 8.3.3.2 computes. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the risk, connection and configuration item records. It is held to the decision rights record. The IT agent performs it. It computes it threat assessment."
export const e8_3_3_2: Element = {
  id: "8.3.3.2", level: 4, parent: E8_3_3,
  pcf_id: 20723,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: ConfigurationItem, words: "critical company systems under attack" }, {
    event: proposed({ record: Risk }, TEMPLATE_DRAFT),
    source: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_2 }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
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

// APQC PCF 8.0, element 20724, name: "Create and maintain IT compliance requirements"
// APQC PCF 8.0, element 20724, definition: "Develop and maintain IT compliance standards. Maintaining requirements set forth by such directives as GRCP, PMI RMP, CGRC, CGEIT, CRMA."
// Ours, printed from the slots below, name: "Keep each requirement of a company system under the rules that bind it"
// Ours, printed from the slots below, definition: "Keep each requirement of a company system under the rules that bind it, so that whoever makes a company system under the rules that bind it, and whoever checks it, mean the same thing by done. What must hold is stated by the control record. Where it comes from is stated by the obligation record and the policy record. What must meet it is stated by the control record. By when it must hold is stated by the obligation record. That it holds is shown by the control test record. It is changed or dropped only by the decision rights record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the obligation, policy and control records. It is held to the decision rights record. The IT agent performs it. It writes the control record."
export const e8_3_3_3: Element = {
  id: "8.3.3.3", level: 4, parent: E8_3_3,
  pcf_id: 20724,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Control, words: "a company system under the rules that bind it" }, {
    must_hold: proposed({ record: Control }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Obligation }, { record: Policy }], TEMPLATE_DRAFT),
    met_by: proposed({ record: Control }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    check: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20942, name: "Create and maintain IT security policies, standards, and procedures"
// APQC PCF 8.0, element 20942, definition: "Develop and maintain an architecture for securing and ensuring the privacy of data flows throughout the organization. Create, test, evaluate, and implement IT security policies to ensure the safe use of IT services and solutions."
// Ours, printed from the slots below, name: "Keep the policy on the safe use of company systems"
// Ours, printed from the slots below, definition: "Keep the policy on the safe use of company systems, so that every case of the safe use of company systems is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from it threat assessment, which activity 8.3.3.8 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for using and changing company systems safely, so that using and changing company systems safely comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the process record. Whether it goes right is seen from it threat assessment, which activity 8.3.3.9 computes. Who answers for it is stated by the process record. It starts when the it threat assessment record is written. It reads the obligation, risk, policy and it threat assessment records. It is held to the decision rights record. The IT agent performs it. It writes the policy record."
export const e8_3_3_4: Element = {
  id: "8.3.3.4", level: 4, parent: E8_3_3,
  pcf_id: 20942,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "the safe use of company systems" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Process, words: "using and changing company systems safely" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed({ record: Process }, TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: Process }, TEMPLATE_DRAFT),
      watched: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_9 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the safe use of IT services", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20725, name: "Develop and deploy risk management training"
// APQC PCF 8.0, element 20725, definition: "Develop and implement training in regard to managing IT risks, understanding criticality, impact, and opportunities associated with business objectives."
// Ours, printed from the slots below, name: "Set up the training in spotting and handling IT risk"
// Ours, printed from the slots below, definition: "Set up the training in spotting and handling IT risk, so that people can do what spotting and handling IT risk asks of them, and not only recall it. What people cannot do yet is stated by it threat assessment, which activity 8.3.3.8 computes. Who is trained is stated by a training request that activity 8.3.3.5 raises. What they learn is stated by the risk record and the policy record. When it happens, and who gives it, is stated by the training plan record. That they can do it now is shown by learning evaluation, which activity 7.3.4.7 computes. It starts when the policy record is written or the it threat assessment record is written. It reads the risk, policy and it threat assessment records. It is held to the decision rights record. The IT agent performs it. It raises a training request."
export const e8_3_3_5: Element = {
  id: "8.3.3.5", level: 4, parent: E8_3_3,
  pcf_id: 20725,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TrainingTemplate, { of: Risk, words: "spotting and handling IT risk" }, {
    gap: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    who: proposed({ request: TrainingRequest, raised_by: E8_3_3_5 }, TEMPLATE_DRAFT),
    content: proposed([{ record: Risk }, { record: Policy }], TEMPLATE_DRAFT),
    when: proposed({ record: TrainingPlan }, TEMPLATE_DRAFT),
    worked: proposed({ computed: LearningEvaluationComputation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Policy, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20726, name: "Establish risk reporting capabilities and responsibilities"
// APQC PCF 8.0, element 20726, definition: "Establishing processes to communicate IT risk to the organization."
// Ours, printed from the slots below, name: "Set up the report on IT risk"
// Ours, printed from the slots below, definition: "Set up the report on IT risk, so that its readers know how IT risk stands, and can trust the figures without asking again. Who reads it is stated by the risk reporting decision. What they decide with it is stated by the IT risk tolerance decision. The period it covers is stated by the risk reporting decision. What it says is stated by it threat assessment, which activity 8.3.3.8 computes. Its figures come from the risk record and the control record. When it is due is stated by the risk reporting decision. Who stands behind it is stated by the risk reporting decision. It starts when the it threat assessment record is written. It reads the risk and it threat assessment records. It is held to the decision rights record. The founder performs it. It records the risk reporting decision."
export const e8_3_3_6: Element = {
  id: "8.3.3.6", level: 4, parent: E8_3_3,
  pcf_id: 20726,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: RiskReportingDecision, words: "IT risk" }, {
    readers: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    decides: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    period: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    content: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: Control }], TEMPLATE_DRAFT),
    due: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    signed_by: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskReportingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ItThreatAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to communicate IT risk to the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20727, name: "Establish communication standards"
// APQC PCF 8.0, element 20727, definition: "Establishing standards for communications within the organization which creates the road map for successful understanding of strategic initiatives for both business units and information technology services."
// Ours, printed from the slots below, name: "Set the policy on talk between IT and the rest of the business"
// Ours, printed from the slots below, definition: "Set the policy on talk between IT and the rest of the business, so that every case of talk between IT and the rest of the business is decided the same way, without asking each time. The rules are stated by the risk reporting decision. Whom and what they bind is stated by the risk reporting decision. The figures it fixes are stated by nothing, because the way IT talks with the business is held to no figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from nothing, because nothing checks whether IT news went out the agreed way. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because the decision on risk reporting names no date to read it again. It starts when the policy record is written. It reads the policy and risk reporting records. It is held to the decision rights record. The founder performs it. It records the risk reporting decision."
export const e8_3_3_7: Element = {
  id: "8.3.3.7", level: 4, parent: E8_3_3,
  pcf_id: 20727,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: RiskReportingDecision, words: "talk between IT and the rest of the business" }, {
    rules: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    binds: proposed({ decision: RiskReportingDecision }, TEMPLATE_DRAFT),
    limits: proposed({ none: "the way IT talks with the business is held to no figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ none: "nothing checks whether IT news went out the agreed way" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "the decision on risk reporting names no date to read it again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskReportingDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: RiskReportingDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20728, name: "Conduct IT risk and threat assessments"
// APQC PCF 8.0, element 20728, definition: "Evaluate IT risk and threat assessments by way of IT assets, information security, and breach points within the organization."
// Ours, printed from the slots below, name: "Carry out the assessment of the safety of each connected system and device"
// Ours, printed from the slots below, definition: "Carry out the assessment of the safety of each connected system and device, so that whether the safety of each connected system and device is good enough is known from evidence, and something is done about it. What is looked at is stated by the connection record and the configuration item record. It is held against the control record. The evidence is stated by the permission record and the risk record. What was found is stated by it threat assessment, which activity 8.3.3.8 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the control record and a training request that activity 8.3.3.5 raises. It starts when the control record is written. It reads the connection, configuration item, permission, risk and control records. It is held to the decision rights record. The IT agent performs it. It computes it threat assessment."
export const e8_3_3_8: Element = {
  id: "8.3.3.8", level: 4, parent: E8_3_3,
  pcf_id: 20728,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Connection, words: "the safety of each connected system and device" }, {
    of: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    against: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Permission }, { record: Risk }], TEMPLATE_DRAFT),
    found: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_8 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed([{ record: Control }, { request: TrainingRequest, raised_by: E8_3_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20729, name: "Monitor and manage IT activity risk"
// APQC PCF 8.0, element 20729, definition: "Monitoring and managing risks related to IT adoption within the organization."
// Ours, printed from the slots below, name: "Watch each risk to the business in its everyday use of IT"
// Ours, printed from the slots below, definition: "Watch each risk to the business in its everyday use of IT, so that what could harm the business in its everyday use of IT is answered before it happens. What could happen is stated by it threat assessment, which activity 8.3.3.9 computes. What would cause it is stated by the permission record and the connection record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when an obligation is added, a new threat is identified, a connection is added or the quarterly review falls due. It reads the risk, connection, configuration item and permission records. It is held to the decision rights record. The IT agent performs it. It computes it threat assessment."
export const e8_3_3_9: Element = {
  id: "8.3.3.9", level: 4, parent: E8_3_3,
  pcf_id: 20729,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Permission, words: "the business in its everyday use of IT" }, {
    event: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_9 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Permission }, { record: Connection }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Permission, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20730, name: "Identify, supervise and monitor IT risk mitigation measures"
// APQC PCF 8.0, element 20730, definition: "Identifying and supervising a blueprint of measures for managing risk in IT. Monitor actions to enhance opportunities and reduce threats to project objectives."
// Ours, printed from the slots below, name: "Carry out the assessment of the work done to bring each IT risk down"
// Ours, printed from the slots below, definition: "Carry out the assessment of the work done to bring each IT risk down, so that whether the work done to bring each IT risk down is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against the risk record. The evidence is stated by the control test record. What was found is stated by it threat assessment, which activity 8.3.3.10 computes. Who judges is stated by the activity assignments record. What is done about it is stated by the risk record. It starts when the control record is written. It reads the risk and control records. It is held to the decision rights record. The IT agent performs it. It computes it threat assessment."
export const e8_3_3_10: Element = {
  id: "8.3.3.10", level: 4, parent: E8_3_3,
  pcf_id: 20730,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the work done to bring each IT risk down" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed({ record: Risk }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed({ computed: ItThreatAssessmentComputation, from: E8_3_3_10 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItThreatAssessment, type: "computed", place: "inside", by: ItThreatAssessmentComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
