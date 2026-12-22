// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_7, E9_7_1, E9_7_1_8, E9_7_2, E9_7_4, E9_7_5, E9_8_2_1, E9_10_2, E9_10_3, E9_11_4 } from "./handles.ts";
import { E10_2_2, E10_4_3 } from "../../assets/pcf/handles.ts";
import { E13_2_1 } from "../../capabilities/pcf/handles.ts";
import { E12_4_9 } from "../../external-relationships/pcf/handles.ts";
import { E1_3_5 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, ChangeTemplate, ControlTemplate, Governance, PerformanceTemplate, PolicyTemplate, ProcessTemplate, RequirementTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ControlTest } from "../../../records/types/control-test.record.ts";
import { Control } from "../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ControlEffectivenessComputation = owed("control-effectiveness", "computation", "a computation with no module yet");
const CashTimingDecision = owed("cash-timing", "decision", "a decision kind with no module yet", "timing of payments");
const HedgeCurrencyDecision = owed("hedge-currency", "decision", "a decision kind with no module yet", "whether to hedge a currency");
const SecurityRequirementsRequest = owed("security-requirements", "request", "a request kind with no module yet", "set the security requirements on bank connections");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const FinancialInstrumentAdded = owed("financial-instrument-added", "trigger", "an event with no module yet", "a new financial instrument is added");
const IntakeFinished = owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished");
const MoneyAccountAdded = owed("money-account-added", "trigger", "an event with no module yet", "a new money account is added");

// APQC PCF 8.0, element 10758, name: "Manage treasury policies and procedures"
// APQC PCF 8.0, element 10758, definition: "Managing rules and regulations for investments in trading in bonds, currencies, financial derivatives, etc. Establish policies and procedures for investments made. Optimize liquidity in treasury operations."
// Ours, printed from the slots below, name: "Manage the governance of cash, borrowing and investing"
// Ours, printed from the slots below, definition: "Manage the governance of cash, borrowing and investing, so that decisions about cash, borrowing and investing are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the timing of payments decision and the whether to hedge a currency decision. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the policy record. Whether the rules are kept is seen from the control test record. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the money account, financial instrument, risk, obligation and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy, control and control test records. It raises a request to set the security requirements on bank connections."
export const e9_7_1: Element = {
  id: "9.7.1", level: 3, parent: E9_7,
  pcf_id: 10758,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: MoneyAccount, words: "cash, borrowing and investing" }, {
    decisions: proposed([{ decision: CashTimingDecision }, { decision: HedgeCurrencyDecision }], TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Policy, type: "stored", place: "inside" },
    { record: Control, type: "stored", place: "inside" },
    { record: ControlTest, type: "stored", place: "inside" },
    { record: SecurityRequirementsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: MoneyAccountAdded },
    { kind: "event", ref: FinancialInstrumentAdded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_7_2,"kind":"control"},{"to":E9_7_4,"kind":"control"},{"to":E9_7_5,"kind":"control"},{"to":E9_10_2,"kind":"control"},{"to":E9_10_3,"kind":"control"},{"to":E10_4_3,"kind":"control"},{"to":E9_11_4,"kind":"control"},{"to":E10_2_2,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E12_4_9,"kind":"control"},{"to":E1_3_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10885, name: "Establish scope and governance of treasury operations"
// APQC PCF 8.0, element 10885, definition: "Selecting opportunities and the authoritative body for investments in trading in bonds, currencies, financial derivatives, etc."
// Ours, printed from the slots below, name: "Set the policy on which money is looked after centrally and who decides on it"
// Ours, printed from the slots below, definition: "Set the policy on which money is looked after centrally and who decides on it, so that every case of which money is looked after centrally and who decides on it is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the money account, financial instrument, obligation and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_7_1_1: Element = {
  id: "9.7.1.1", level: 4, parent: E9_7_1,
  pcf_id: 10885,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: MoneyAccount, words: "which money is looked after centrally and who decides on it" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_7_1 },
    { ref: Delegation, source: E9_7_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10886, name: "Establish and publish treasury policies"
// APQC PCF 8.0, element 10886, definition: "Creating and providing investment regulations for the organization. Establish policies and procedures for investments to optimize liquidity in treasury operations. Create a written copy of it."
// Ours, printed from the slots below, name: "Set and share the policy on how cash is held, moved and invested"
// Ours, printed from the slots below, definition: "Set and share the policy on how cash is held, moved and invested, so that every case of how cash is held, moved and invested is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the control test record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the policy, risk and obligation records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_7_1_2: Element = {
  id: "9.7.1.2", level: 4, parent: E9_7_1,
  pcf_id: 10886,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set and share", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: MoneyAccount, words: "how cash is held, moved and invested" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E9_7_1 },
    { ref: Delegation, source: E9_7_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for investments to optimize liquidity in treasury operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10887, name: "Develop treasury procedures"
// APQC PCF 8.0, element 10887, definition: "Making processes for investing. Create steps for investments in bonds, currencies, and financial derivatives in order to optimize company's liquidity, invest excess cash, and reduce its financial risks."
// Ours, printed from the slots below, name: "Write the process for moving, holding and investing cash"
// Ours, printed from the slots below, definition: "Write the process for moving, holding and investing cash, so that moving, holding and investing cash comes out the same way each time, whoever does the work. What starts it is stated by nothing, because the policy record holds the steps but no field for what starts them. What it takes in is stated by the money account record and the financial instrument record. The steps are stated by the policy record. The rules it is held to are stated by the policy record. What comes out is stated by the payment record and the financial instrument record. Whether it goes right is seen from the control test record. Who answers for it is stated by the policy record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the policy, money account, financial instrument and people records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_7_1_3: Element = {
  id: "9.7.1.3", level: 4, parent: E9_7_1,
  pcf_id: 10887,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: MoneyAccount, words: "moving, holding and investing cash" }, {
    start: proposed({ none: "the policy record holds the steps but no field for what starts them" }, TEMPLATE_DRAFT),
    uses: proposed([{ record: MoneyAccount }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    steps: proposed({ record: Policy }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    result: proposed([{ record: Payment }, { record: FinancialInstrument }], TEMPLATE_DRAFT),
    watched: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    owner: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: FinancialInstrument, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10888, name: "Monitor treasury procedures"
// APQC PCF 8.0, element 10888, definition: "Checking treasury processes in order to optimize company's liquidity, invest excess cash, and reduce its financial risks."
// Ours, printed from the slots below, name: "Watch the performance of the daily routine for handling cash"
// Ours, printed from the slots below, definition: "Watch the performance of the daily routine for handling cash, so that where the daily routine for handling cash falls short is seen while there is still time to act. What was expected is stated by the policy record. What happened is stated by the control test record. How far apart the two are is control effectiveness, which activity 9.8.2.1 computes. Why they differ is stated by the control test record. What is done about it is stated by the corrective action record. It starts when the policy record is written. It reads the policy, control and money account records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control test record."
export const e9_7_1_4: Element = {
  id: "9.7.1.4", level: 4, parent: E9_7_1,
  pcf_id: 10888,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ControlTest, words: "the daily routine for handling cash" }, {
    expected: proposed({ record: Policy }, TEMPLATE_DRAFT),
    happened: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    gap: proposed({ computed: ControlEffectivenessComputation, from: E9_8_2_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    answer: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("optimize company 's liquidity", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10889, name: "Audit treasury procedures"
// APQC PCF 8.0, element 10889, definition: "Auditing the treasury function."
// Ours, printed from the slots below, name: "Make the assessment of the whole routine for handling cash"
// Ours, printed from the slots below, definition: "Make the assessment of the whole routine for handling cash, so that whether the whole routine for handling cash is good enough is known from evidence, and something is done about it. What is looked at is stated by the policy record and the control record. It is held against the policy record. The evidence is stated by the control test record. What was found is stated by the control test record. Who judges is stated by the control test record. What is done about it is stated by the policy record. It starts when the policy record is written. It reads the policy, control and control test records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the control test record."
export const e9_7_1_5: Element = {
  id: "9.7.1.5", level: 4, parent: E9_7_1,
  pcf_id: 10889,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.45), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Control, words: "the whole routine for handling cash" }, {
    of: proposed([{ record: Policy }, { record: Control }], TEMPLATE_DRAFT),
    against: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    found: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    by: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    next: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ControlTest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Control, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10890, name: "Revise treasury procedures"
// APQC PCF 8.0, element 10890, definition: "Reassessing all treasury procedures based on audit findings."
// Ours, printed from the slots below, name: "Make each change to the routine for handling cash"
// Ours, printed from the slots below, definition: "Make each change to the routine for handling cash, so that the routine for handling cash is altered on purpose, and what depended on the old way still works. What is altered is stated by the policy record. Why it is made is stated by the control test record. Whom and what it touches is stated by the policy record and the people record. What could go wrong is stated by nothing, because no record says what a new routine could upset. How it is undone is stated by the policy record. It is approved only by the decision rights record. That it took hold is shown by the control test record. It starts when the control test record is written. It reads the policy and control test records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the policy record."
export const e9_7_1_6: Element = {
  id: "9.7.1.6", level: 4, parent: E9_7_1,
  pcf_id: 10890,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Policy, words: "the routine for handling cash" }, {
    from_to: proposed({ record: Policy }, TEMPLATE_DRAFT),
    reason: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    touches: proposed([{ record: Policy }, { record: People }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a new routine could upset" }, TEMPLATE_DRAFT),
    back: proposed({ record: Policy }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: ControlTest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10891, name: "Develop and confirm internal controls for treasury"
// APQC PCF 8.0, element 10891, definition: "Creating and managing the internal control systems for investments in bonds, currencies, and financial derivatives to verify procedures."
// Ours, printed from the slots below, name: "Set up the controls on holding and moving cash"
// Ours, printed from the slots below, definition: "Set up the controls on holding and moving cash, so that a mistake or a fraud in holding and moving cash is stopped, or seen soon after. The risk it holds down is stated by the risk record. What it checks or limits is stated by the control record. It is performed by the control record. When it runs is stated by the control record. That it ran is shown by the control test record. What follows when it fails is stated by the corrective action record. It starts when the policy record is written. It reads the policy, risk and people records. It is held to the delegation record. The finance agent performs it. It writes the control record."
export const e9_7_1_7: Element = {
  id: "9.7.1.7", level: 4, parent: E9_7_1,
  pcf_id: 10891,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: MoneyAccount, words: "holding and moving cash" }, {
    risk: proposed({ record: Risk }, TEMPLATE_DRAFT),
    check: proposed({ record: Control }, TEMPLATE_DRAFT),
    by: proposed({ record: Control }, TEMPLATE_DRAFT),
    when: proposed({ record: Control }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    failed: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Control, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E9_7_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to verify procedures", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10892, name: "Define treasury security requirements"
// APQC PCF 8.0, element 10892, definition: "Describing the need of treasury security requirements for controlling access, reliability of information, accountability, and availability of information in the organization."
// Ours, printed from the slots below, name: "Set each requirement of safe access to the bank accounts"
// Ours, printed from the slots below, definition: "Set each requirement of safe access to the bank accounts, so that whoever makes safe access to the bank accounts, and whoever checks it, mean the same thing by done. What must hold is stated by a request to set the security requirements on bank connections that activity 9.7.1.8 raises. Where it comes from is stated by the risk record. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because a request has no field for the date it must be met by. That it holds is shown by nothing, because no record yet shows that a bank link meets what was asked of it. It is changed or dropped only by the decision rights record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the money account, risk and people records. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to set the security requirements on bank connections."
export const e9_7_1_8: Element = {
  id: "9.7.1.8", level: 4, parent: E9_7_1,
  pcf_id: 10892,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "safe access to the bank accounts" }, {
    must_hold: proposed({ request: SecurityRequirementsRequest, raised_by: E9_7_1_8 }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Risk }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request has no field for the date it must be met by" }, TEMPLATE_DRAFT),
    check: proposed({ none: "no record yet shows that a bank link meets what was asked of it" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SecurityRequirementsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
