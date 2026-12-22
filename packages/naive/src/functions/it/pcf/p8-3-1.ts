// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_2_5, E8_3, E8_3_1, E8_3_1_4, E8_3_1_8, E8_3_1_9, E8_3_1_10, E8_3_3, E8_3_6_3, E8_3_8, E8_5_3, E8_5_5, E8_6_3, E8_6_5, E8_7_6, E8_7_7 } from "./handles.ts";
import { E9_8_2 } from "../../finance/pcf/handles.ts";
import { E2_1_4, E2_3_3 } from "../../products/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ControlTemplate, DecisionTemplate, GoalTemplate, InformationTemplate, ObligationTemplate, RiskTemplate, RoleTemplate, StrategyTemplate, SystemTemplate } from "../../metamodel/head-nouns.ts";
import { ActivityAssignments } from "../../../records/types/activity-assignments.record.ts";
import { Audit } from "../../../records/types/audit.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Permission } from "../../../records/types/permission.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItComplianceStatusComputation = owed("it-compliance-status", "computation", "a computation with no module yet");
const RiskTreatmentStatusComputation = owed("risk-treatment-status", "computation", "a computation with no module yet");
const ItRiskToleranceDecision = owed("it-risk-tolerance", "decision", "a decision kind with no module yet", "IT risk tolerance");
const RiskToleranceDecision = owed("risk-tolerance", "decision", "a decision kind with no module yet", "risk tolerance");
const RiskEntryRequest = owed("risk-entry", "request", "a request kind with no module yet", "risk entry");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet", "IT agent");
const ConnectionAdded = owed("connection-added", "trigger", "an event with no module yet", "a connection is added");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const ObligationAdded = owed("obligation-added", "trigger", "an event with no module yet", "an obligation is added");

// APQC PCF 8.0, element 20707, name: "Develop IT compliance, risk, and security strategy"
// APQC PCF 8.0, element 20707, definition: "Ensuring that the organization effectively manages IT and cybersecurity risks by developing rules, standards, and strategies that safeguard the confidentiality, integrity, and availability of IT and OT assets. Establish compliance objectives, align with recognized cybersecurity frameworks, and integrate IT and OT risk management to create a unified approach."
// Ours, printed from the slots below, name: "Set the strategy for risk, security and compliance in company systems"
// Ours, printed from the slots below, definition: "Set the strategy for risk, security and compliance in company systems, so that the separate choices about risk, security and compliance in company systems pull the same way. The goal it serves is stated by the goal record and the obligation record. What stands in the way is stated by the risk record. The approach chosen is stated by the IT risk tolerance decision. What it chooses not to do is stated by the IT risk tolerance decision. Why it should work is stated by the obligation record and the industry anatomy record. Whether it works is seen from it compliance status, which activity 8.3.6.3 computes. It is settled, and changed, only by the decision rights record and the delegation record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the obligation, risk, industry anatomy, constraints, connection and configuration item records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record. It records the IT risk tolerance decision. It raises a risk entry request."
export const e8_3_1: Element = {
  id: "8.3.1", level: 3, parent: E8_3,
  pcf_id: 20707,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ItRiskToleranceDecision, words: "risk, security and compliance in company systems" }, {
    end: proposed([{ record: Goal }, { record: Obligation }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Obligation }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    settled_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItRiskToleranceDecision, type: "stored", place: "inside" },
    { record: RiskEntryRequest, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ObligationAdded },
    { kind: "event", ref: ConnectionAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to create a unified approach", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: proposed([{"to":E2_1_4,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E8_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_3,"kind":"control"},{"to":E9_8_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_6_3,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E11_2_2,"kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 20708, name: "Determine and evaluate IT regulatory and audit requirements"
// APQC PCF 8.0, element 20708, definition: "Determining and evaluating IT regulatory and audit requirements. Train employees on regulatory and audit requirements. Records for the appropriate regulatory and audit agencies must be maintained and the new product process must be approved by the appropriate regulatory body before it is published to the organization."
// Ours, printed from the slots below, name: "Find the obligations on company systems and data"
// Ours, printed from the slots below, definition: "Find the obligations on company systems and data, so that the business does what it must about company systems and data, and can show that it did. What must or must not be done is stated by the obligation record. Where it comes from is stated by the obligation record. Who must do it is stated by the obligation record. By when is stated by the obligation record. That it was kept is shown by the obligation record and the audit record. What follows when it is not kept is stated by the obligation record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the obligation and industry anatomy records. It is held to the decision rights and delegation records. The IT agent performs it. It records the IT risk tolerance decision."
export const e8_3_1_1: Element = {
  id: "8.3.1.1", level: 4, parent: E8_3_1,
  pcf_id: 20708,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ObligationTemplate, { of: Obligation, words: "company systems and data" }, {
    says: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    source: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    bound: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    shown: proposed([{ record: Obligation }, { record: Audit }], TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRiskToleranceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20940, name: "Understand business unit risk tolerance"
// APQC PCF 8.0, element 20940, definition: "Understand the risk tolerance levels of individual business units, given risk-return trade-offs for one or more anticipated and predictable consequences."
// Ours, printed from the slots below, name: "Gather the information about how much risk each part of the business can bear"
// Ours, printed from the slots below, definition: "Gather the information about how much risk each part of the business can bear, so that anyone who may see it can rely on what is on record about how much risk each part of the business can bear. What it says is stated by the risk tolerance decision and the risk record. Where it comes from is stated by the policy record. What it is used for is stated by the IT risk tolerance decision. That it is right is shown by nothing, because no check holds a stated tolerance against the losses a part of the business could really survive. Who may see and change it is stated by the permission record. How long it is kept is stated by the policy record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk record. It is held to the decision rights and delegation records. The IT agent performs it. It records the IT risk tolerance decision."
export const e8_3_1_2: Element = {
  id: "8.3.1.2", level: 4, parent: E8_3_1,
  pcf_id: 20940,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Risk, words: "how much risk each part of the business can bear" }, {
    holds: proposed([{ decision: RiskToleranceDecision }, { record: Risk }], TEMPLATE_DRAFT),
    source: proposed({ record: Policy }, TEMPLATE_DRAFT),
    used_for: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no check holds a stated tolerance against the losses a part of the business could really survive" }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRiskToleranceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20709, name: "Establish IT risk tolerance"
// APQC PCF 8.0, element 20709, definition: "Determine the specific maximum risk to take in quantitative terms for each relevant risk sub-category, including strategic, operational, financial, and compliance risks."
// Ours, printed from the slots below, name: "Make the decision about the most risk to accept in company systems"
// Ours, printed from the slots below, definition: "Make the decision about the most risk to accept in company systems, so that the choice about the most risk to accept in company systems is made once, by the one who may make it, for reasons that can be read later. The question is stated by the IT risk tolerance decision. What could be chosen is stated by the IT risk tolerance decision. The options are judged by the constraints record and the industry anatomy record. What is known about each option is stated by the risk record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the control record and a risk entry request that activity 8.3.1.4 raises. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk, constraints and industry anatomy records. It is held to the decision rights and delegation records. The founder performs it. It records the IT risk tolerance decision."
export const e8_3_1_3: Element = {
  id: "8.3.1.3", level: 4, parent: E8_3_1,
  pcf_id: 20709,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ItRiskToleranceDecision, words: "the most risk to accept in company systems" }, {
    question: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: IndustryAnatomy }], TEMPLATE_DRAFT),
    evidence: proposed({ record: Risk }, TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed([{ record: Control }, { request: RiskEntryRequest, raised_by: E8_3_1_4 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRiskToleranceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_3_1 },
    { ref: Delegation, source: E8_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20710, name: "Establish risk ownership"
// APQC PCF 8.0, element 20710, definition: "Establish an individual or a group who is ultimately accountable for ensuring that IT risks are managed appropriately."
// Ours, printed from the slots below, name: "Make the decision about who answers for each IT risk"
// Ours, printed from the slots below, definition: "Make the decision about who answers for each IT risk, so that the choice about who answers for each IT risk is made once, by the one who may make it, for reasons that can be read later. The question is stated by the risk record. What could be chosen is stated by the people record. The options are judged by nothing, because no rule says what makes a person the right owner for an IT risk. What is known about each option is stated by the risk record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by a risk entry request that activity 8.3.1.4 raises. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk and configuration item records. It is held to the decision rights and delegation records. The IT agent performs it. It raises a risk entry request."
export const e8_3_1_4: Element = {
  id: "8.3.1.4", level: 4, parent: E8_3_1,
  pcf_id: 20710,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Risk, words: "who answers for each IT risk" }, {
    question: proposed({ record: Risk }, TEMPLATE_DRAFT),
    options: proposed({ record: People }, TEMPLATE_DRAFT),
    criteria: proposed({ none: "no rule says what makes a person the right owner for an IT risk" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Risk }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskEntryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20711, name: "Establish and maintain risk management roles"
// APQC PCF 8.0, element 20711, definition: "Determine and maintain roles that are specialized in each risk areas and coordinating all risk management activities for IT function with due escalation structure."
// Ours, printed from the slots below, name: "Fill each role in the day-to-day handling of IT risk"
// Ours, printed from the slots below, definition: "Fill each role in the day-to-day handling of IT risk, so that every part of the day-to-day handling of IT risk has one holder who knows it is theirs. What its holder answers for is stated by the IT risk tolerance decision. What its holder may decide is stated by the decision rights record and the delegation record. What its holder must be able to do is stated by the role record. Who holds it is stated by the IT risk tolerance decision and the people record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names who stands in for a person who holds an IT risk role. It starts when the risk entry request is raised. It reads the risk and risk entry records. It is held to the decision rights and delegation records. The founder performs it. It records the IT risk tolerance decision."
export const e8_3_1_5: Element = {
  id: "8.3.1.5", level: 4, parent: E8_3_1,
  pcf_id: 20711,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("fill", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: Role, words: "the day-to-day handling of IT risk" }, {
    does: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ record: Role }, TEMPLATE_DRAFT),
    holder: proposed([{ decision: ItRiskToleranceDecision }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names who stands in for a person who holds an IT risk role" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRiskToleranceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: RiskEntryRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_3_1 },
    { ref: Delegation, source: E8_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20712, name: "Establish compliance objectives"
// APQC PCF 8.0, element 20712, definition: "Establishing compliance objectives which ensures that the organization has systems of internal controls that adequately measure and manage IT risk."
// Ours, printed from the slots below, name: "Set each goal for keeping company systems within the rules"
// Ours, printed from the slots below, definition: "Set each goal for keeping company systems within the rules, so that everyone working on keeping company systems within the rules can tell what is meant to become true, and whether it has. What is true once it is met is stated by the IT risk tolerance decision. The figure that shows it is stated by it compliance status, which activity 8.3.6.3 computes. The date it is meant for is stated by the obligation record. Who answers for it is stated by the obligation record. The larger goal it serves is stated by the obligation record and the constraints record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the obligation and constraints records. It is held to the decision rights record. The founder performs it. It records the IT risk tolerance decision."
export const e8_3_1_6: Element = {
  id: "8.3.1.6", level: 4, parent: E8_3_1,
  pcf_id: 20712,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: Obligation, words: "keeping company systems within the rules" }, {
    true_when: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    measure: proposed({ computed: ItComplianceStatusComputation, from: E8_3_6_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    serves: proposed([{ record: Obligation }, { record: Constraints }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ItRiskToleranceDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20941, name: "Identify systems to support compliance"
// APQC PCF 8.0, element 20941, definition: "Identifying and adopting information technology solutions to support changing regulatory compliance. Safeguard compliance and manage risk by outlining the risk policies and procedures."
// Ours, printed from the slots below, name: "Choose the system for keeping to the rules and proving it"
// Ours, printed from the slots below, definition: "Choose the system for keeping to the rules and proving it, so that those who rely on keeping to the rules and proving it can count on it to work, and know what happens when it does not. What it does for its users is stated by the control record. What it is made of is stated by the configuration item record. What it is connected to is stated by the connection record. Who uses it is stated by the permission record. How well it is working is seen from the connection record. What happens when it fails is stated by the connection record. Who answers for it is stated by the configuration item record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the obligation, connection and configuration item records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record."
export const e8_3_1_7: Element = {
  id: "8.3.1.7", level: 4, parent: E8_3_1,
  pcf_id: 20941,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: Control, words: "keeping to the rules and proving it" }, {
    does: proposed({ record: Control }, TEMPLATE_DRAFT),
    parts: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
    connects: proposed({ record: Connection }, TEMPLATE_DRAFT),
    users: proposed({ record: Permission }, TEMPLATE_DRAFT),
    state: proposed({ record: Connection }, TEMPLATE_DRAFT),
    failure: proposed({ record: Connection }, TEMPLATE_DRAFT),
    owner: proposed({ record: ConfigurationItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support compliance", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20713, name: "Identify and evaluate IT risk"
// APQC PCF 8.0, element 20713, definition: "Developing a timely and continuous process to identify and evaluate activities that might hinder IT operations or an IT project's goals."
// Ours, printed from the slots below, name: "Find each risk to IT operations and IT projects"
// Ours, printed from the slots below, definition: "Find each risk to IT operations and IT projects, so that what could harm IT operations and IT projects is answered before it happens. What could happen is stated by a risk entry request that activity 8.3.1.8 raises. What would cause it is stated by a risk entry request that activity 8.3.1.8 raises. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk, connection and configuration item records. It is held to the decision rights and delegation records. The IT agent performs it. It raises a risk entry request."
export const e8_3_1_8: Element = {
  id: "8.3.1.8", level: 4, parent: E8_3_1,
  pcf_id: 20713,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "IT operations and IT projects" }, {
    event: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_8 }, TEMPLATE_DRAFT),
    source: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_8 }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskEntryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20714, name: "Evaluate IT-related risks resiliency"
// APQC PCF 8.0, element 20714, definition: "Assess IT-related risk resilience strategies to ensure that the organization effectively manages its risk."
// Ours, printed from the slots below, name: "Carry out the assessment of the business's ability to withstand each IT risk"
// Ours, printed from the slots below, definition: "Carry out the assessment of the business's ability to withstand each IT risk, so that whether the business's ability to withstand each IT risk is good enough is known from evidence, and something is done about it. What is looked at is stated by the risk record. It is held against the IT risk tolerance decision. The evidence is stated by the configuration item record and the connection record. What was found is stated by a risk entry request that activity 8.3.1.9 raises. Who judges is stated by the activity assignments record. What is done about it is stated by the risk record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk, configuration item, connection and risk entry records. It is held to the decision rights and delegation records. The IT agent performs it. It raises a risk entry request."
export const e8_3_1_9: Element = {
  id: "8.3.1.9", level: 4, parent: E8_3_1,
  pcf_id: 20714,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Risk, words: "the business's ability to withstand each IT risk" }, {
    of: proposed({ record: Risk }, TEMPLATE_DRAFT),
    against: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    found: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_9 }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: RiskEntryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: RiskEntryRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the organization effectively manages its risk", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 20715, name: "Create IT risk mitigation strategies and approaches"
// APQC PCF 8.0, element 20715, definition: "Developing activities to improve performance opportunities and lessen threats in IT. Evolve strategies and policies to attain organizational objectives."
// Ours, printed from the slots below, name: "Set the strategy for bringing IT risk down to an acceptable level"
// Ours, printed from the slots below, definition: "Set the strategy for bringing IT risk down to an acceptable level, so that the separate choices about bringing IT risk down to an acceptable level pull the same way. The goal it serves is stated by the IT risk tolerance decision. What stands in the way is stated by the risk record. The approach chosen is stated by the control record. What it chooses not to do is stated by nothing, because no record says which ways of lowering a risk were turned down. Why it should work is stated by the risk record and the configuration item record. Whether it works is seen from risk treatment status, which activity 11.1.2.4 computes. It is settled, and changed, only by the decision rights record. It starts when the risk entry request is raised or the IT risk tolerance decision is taken. It reads the risk, obligation, configuration item, connection, risk entry and IT risk tolerance records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record."
export const e8_3_1_10: Element = {
  id: "8.3.1.10", level: 4, parent: E8_3_1,
  pcf_id: 20715,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: Risk, words: "bringing IT risk down to an acceptable level" }, {
    end: proposed({ decision: ItRiskToleranceDecision }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ record: Control }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says which ways of lowering a risk were turned down" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Risk }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    progress: proposed({ computed: RiskTreatmentStatusComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: RiskEntryRequest, place: "inside" },
    { record: ItRiskToleranceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to improve performance opportunities and lessen threats in IT", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21695, name: "Align IT risk management with cybersecurity frameworks"
// APQC PCF 8.0, element 21695, definition: "Include alignment with established cybersecurity frameworks like NIST CSF, ISO 27001, and ENISA risk management guidelines."
// Ours, printed from the slots below, name: "Carry out the assessment of the fit between IT safeguards and published security standards"
// Ours, printed from the slots below, definition: "Carry out the assessment of the fit between IT safeguards and published security standards, so that whether the fit between IT safeguards and published security standards is good enough is known from evidence, and something is done about it. What is looked at is stated by the control record. It is held against nothing, because no record holds the text of a published security standard, and a control only names the entry it comes from. The evidence is stated by the control record. What was found is stated by the control record. Who judges is stated by the activity assignments record. What is done about it is stated by the control record. It starts when the risk entry request is raised or the IT risk tolerance decision is taken. It reads the risk, obligation and IT risk tolerance records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record."
export const e8_3_1_10_1: Element = {
  id: "8.3.1.10.1", level: 5, parent: E8_3_1_10,
  pcf_id: 21695,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the fit between IT safeguards and published security standards" }, {
    of: proposed({ record: Control }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record holds the text of a published security standard, and a control only names the entry it comes from" }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Control }, TEMPLATE_DRAFT),
    found: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ record: Control }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: ItRiskToleranceDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21696, name: "Integrate IT and OT risk management strategies"
// APQC PCF 8.0, element 21696, definition: "Ensure risk management processes are extended to cover OT systems and environments."
// Ours, printed from the slots below, name: "Extend the controls on the running of machines and equipment by computer"
// Ours, printed from the slots below, definition: "Extend the controls on the running of machines and equipment by computer, so that a mistake or a fraud in the running of machines and equipment by computer is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control record and the control test record. What follows when it fails is stated by the corrective action record. It starts when the risk entry request is raised or the IT risk tolerance decision is taken. It reads the risk, configuration item and connection records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the control record."
export const e8_3_1_10_2: Element = {
  id: "8.3.1.10.2", level: 5, parent: E8_3_1_10,
  pcf_id: 21696,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("extend", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: ConfigurationItem, words: "the running of machines and equipment by computer" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Control }, { record: ControlTest }], TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
