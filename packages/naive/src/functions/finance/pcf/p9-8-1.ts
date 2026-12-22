// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_8, E9_8_1, E9_8_1_1, E9_8_1_4, E9_8_1_5, E9_8_2_1 } from "./handles.ts";
import { E7_2_1 } from "../../human-capital/pcf/handles.ts";
import { E3_5_4, E3_5_6, E3_5_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_4 } from "../../products/pcf/handles.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../service-delivery/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { E4_2_3, E4_2_4, E4_3_2, E4_3_4, E4_4_3 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { GoalTemplate, Governance, OrganizationStructure, PolicyTemplate, RiskTemplate, RoleTemplate } from "../../metamodel/head-nouns.ts";
import { BoardMeeting } from "../../../records/types/board-meeting.record.ts";
import { Board } from "../../../records/types/board.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ControlEffectivenessComputation = owed("control-effectiveness", "computation", "a computation with no module yet");
const RiskToleranceDecision = owed("risk-tolerance", "decision", "a decision kind with no module yet", "risk tolerance");
const BoardRequest = owed("board", "request", "a request kind with no module yet", "establish the board and audit committee");
const ProcessRisksRequest = owed("process-risks", "request", "a request kind with no module yet", "set process objectives, risks and risk tolerances");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const DecisionRightsChanged = owed("decision-rights-changed", "trigger", "an event with no module yet", "decision rights change");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const VenturePhaseMoved = owed("venture-phase-moved", "trigger", "an event with no module yet", "the venture phase moves");

// APQC PCF 8.0, element 10762, name: "Establish internal controls, policies, and procedures"
// APQC PCF 8.0, element 10762, definition: "Forming rules and regulations to ensure the achievement of effectiveness, proficiency of operations, and reliability of financial reporting."
// Ours, printed from the slots below, name: "Set up the governance of the checks that keep the books and the money right"
// Ours, printed from the slots below, definition: "Set up the governance of the checks that keep the books and the money right, so that decisions about the checks that keep the books and the money right are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the risk tolerance decision. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the policy record. Whether the rules are kept is seen from control effectiveness, which activity 9.8.2.1 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the board, process, risk, values, people and obligation records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control and policy records. It raises a request to establish the board and audit committee and a request to set process objectives, risks and risk tolerances."
export const e9_8_1: Element = {
  id: "9.8.1", level: 3, parent: E9_8,
  pcf_id: 10762,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: Control, words: "the checks that keep the books and the money right" }, {
    decisions: proposed({ decision: RiskToleranceDecision }, TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ControlEffectivenessComputation, from: E9_8_2_1 }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Control, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
    { record: BoardRequest, type: "stored", place: "inside" },
    { record: ProcessRisksRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Board, place: "inside" },
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Values, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: VenturePhaseMoved },
    { kind: "event", ref: DecisionRightsChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the achievement of effectiveness", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":E1_3_5,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_2_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E4_3_4,"kind":"control"},{"to":E4_4_3,"kind":"control"},{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E7_2_1,"kind":"control"}], PAIRWISE_ARROWS, 1),
};

// APQC PCF 8.0, element 10914, name: "Establish board of directors and audit committee"
// APQC PCF 8.0, element 10914, definition: "Establishing board of directors and auditing committee in order to assign roles and responsibilities for internal controls."
// Ours, printed from the slots below, name: "Propose the organization structure for the board and the group that oversees audits"
// Ours, printed from the slots below, definition: "Propose the organization structure for the board and the group that oversees audits, so that everyone in the board and the group that oversees audits knows whom they work with, who decides and where to turn. The groups are stated by a request to establish the board and audit committee that activity 9.8.1.1 raises and the board record. Who answers to whom is stated by nothing, because the board record says who fills each seat but not who answers to whom. The roles in each group are stated by the board record. How the groups work together is stated by the board meeting record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the board, people and obligation records. It is held to the decision rights record. The founder performs it. It raises a request to establish the board and audit committee."
export const e9_8_1_1: Element = {
  id: "9.8.1.1", level: 4, parent: E9_8_1,
  pcf_id: 10914,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrganizationStructure, { of: Board, words: "the board and the group that oversees audits" }, {
    units: proposed([{ request: BoardRequest, raised_by: E9_8_1_1 }, { record: Board }], TEMPLATE_DRAFT),
    lines: proposed({ none: "the board record says who fills each seat but not who answers to whom" }, TEMPLATE_DRAFT),
    roles: proposed({ record: Board }, TEMPLATE_DRAFT),
    together: proposed({ record: BoardMeeting }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BoardRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Board, place: "inside" },
    { record: People, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E9_8_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("assign roles", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10915, name: "Define and communicate code of ethics"
// APQC PCF 8.0, element 10915, definition: "Outlining and communicating a code of ethics act responsibly."
// Ours, printed from the slots below, name: "Write and share the policy on how people in the business must behave"
// Ours, printed from the slots below, definition: "Write and share the policy on how people in the business must behave, so that every case of how people in the business must behave is decided the same way, without asking each time. The rules are stated by the policy record and the values record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from nothing, because no record yet gathers breaches of these rules. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the values and obligation records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_8_1_2: Element = {
  id: "9.8.1.2", level: 4, parent: E9_8_1,
  pcf_id: 10915,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Values, words: "how people in the business must behave" }, {
    rules: proposed([{ record: Policy }, { record: Values }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ none: "no record yet gathers breaches of these rules" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Values, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10916, name: "Assign roles and responsibility for internal controls"
// APQC PCF 8.0, element 10916, definition: "Defining roles, responsibilities, and accountabilities for effectiveness and proficiency of operations and reliability of financial reporting."
// Ours, printed from the slots below, name: "Assign each role in keeping the checks on the books and the money"
// Ours, printed from the slots below, definition: "Assign each role in keeping the checks on the books and the money, so that every part of keeping the checks on the books and the money has one holder who knows it is theirs. What its holder answers for is stated by the control record. What its holder may decide is stated by the decision rights record and the delegation record. What its holder must be able to do is stated by nothing, because a control names its owner but not what the owner must be able to do. Who holds it is stated by the control record and the people record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record says who stands in when a control's owner is away. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the process, risk and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control record."
export const e9_8_1_3: Element = {
  id: "9.8.1.3", level: 4, parent: E9_8_1,
  pcf_id: 10916,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assign", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: Control, words: "keeping the checks on the books and the money" }, {
    does: proposed({ record: Control }, TEMPLATE_DRAFT),
    may: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    needs: proposed({ none: "a control names its owner but not what the owner must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed([{ record: Control }, { record: People }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record says who stands in when a control's owner is away" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_8_1 },
    { ref: Delegation, source: E9_8_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11250, name: "Define business process objectives and risks"
// APQC PCF 8.0, element 11250, definition: "Outlining the objectives and risks associated with a process. Delineate process goals. Determine the risks attached to it. Determine what the process is meant to accomplish, potential issues, a timeline of potential risks, the scope and potential impact of risks, etc."
// Ours, printed from the slots below, name: "Define each goal for a business process"
// Ours, printed from the slots below, definition: "Define each goal for a business process, so that everyone working on a business process can tell what is meant to become true, and whether it has. What is true once it is met is stated by a request to set process objectives, risks and risk tolerances that activity 9.8.1.4 raises and the process record. The figure that shows it is stated by the process record. The date it is meant for is stated by nothing, because a process record has no date for reaching what it is for. Who answers for it is stated by the process record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. Its other object is each risk to what a business process is meant to achieve, so that what could harm what a business process is meant to achieve is answered before it happens. What could happen is stated by a request to set process objectives, risks and risk tolerances that activity 9.8.1.4 raises and the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the process and risk records. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to set process objectives, risks and risk tolerances."
export const e9_8_1_4: Element = {
  id: "9.8.1.4", level: 4, parent: E9_8_1,
  pcf_id: 11250,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: Process, words: "a business process" }, {
    true_when: proposed([{ request: ProcessRisksRequest, raised_by: E9_8_1_4 }, { record: Process }], TEMPLATE_DRAFT),
    measure: proposed({ record: Process }, TEMPLATE_DRAFT),
    due: proposed({ none: "a process record has no date for reaching what it is for" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(RiskTemplate, { of: Risk, words: "what a business process is meant to achieve" }, {
      event: proposed([{ request: ProcessRisksRequest, raised_by: E9_8_1_4 }, { record: Risk }], TEMPLATE_DRAFT),
      source: proposed({ record: Risk }, TEMPLATE_DRAFT),
      likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
      effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
      answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
      owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
      review: proposed({ record: Risk }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11251, name: "Define entity/unit risk tolerances"
// APQC PCF 8.0, element 11251, definition: "Outlining the risk tolerance levels of individual units, as well as the organization as a whole. Determine the specific maximum risk to take in quantitative terms for each relevant risk subcategory, including strategic, operational, financial, and compliance risks."
// Ours, printed from the slots below, name: "Propose the policy on how much risk each part of the business may take"
// Ours, printed from the slots below, definition: "Propose the policy on how much risk each part of the business may take, so that every case of how much risk each part of the business may take is decided the same way, without asking each time. The rules are stated by a request to set process objectives, risks and risk tolerances that activity 9.8.1.5 raises and the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the risk tolerance decision. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the risk record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the risk record. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to set process objectives, risks and risk tolerances."
export const e9_8_1_5: Element = {
  id: "9.8.1.5", level: 4, parent: E9_8_1,
  pcf_id: 11251,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Risk, words: "how much risk each part of the business may take" }, {
    rules: proposed([{ request: ProcessRisksRequest, raised_by: E9_8_1_5 }, { record: Policy }], TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ decision: RiskToleranceDecision }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: Risk }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProcessRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Risk, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
