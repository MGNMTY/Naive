// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9, E9_3_2, E9_3_4, E9_6, E9_6_2, E9_7_2 } from "./handles.ts";
import { E10_4_9 } from "../../assets/pcf/handles.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E7_7_1 } from "../../human-capital/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { DecisionTemplate, LedgerAccountTemplate, PolicyTemplate, TaxTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../records/types/expense-claim.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ExpensePolicyControl = owed("expense-policy", "control", "a rule the function views name, with no module yet", "expense policy");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ExpenseClaimSubmitted = owed("expense-claim-submitted", "trigger", "a request with no module yet", "a person submits an expense claim");

// APQC PCF 8.0, element 10757, name: "Process expense reimbursements"
// APQC PCF 8.0, element 10757, definition: "Processing reimbursements to employees for the expenses incurred during the course of business. Approve and process advancements and reimbursements for employee expenses on the organization's behalf. Capture and report relevant tax data and manage personal accounts."
// Ours, printed from the slots below, name: "Settle each transaction for business costs that staff paid themselves"
// Ours, printed from the slots below, definition: "Settle each transaction for business costs that staff paid themselves, so that the money for business costs that staff paid themselves moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the expense claim record and the payment record. How much is stated by the expense claim record. What entitles it is stated by the expense claim record and the policy record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when a person submits an expense claim. It reads the people, ledger account, money account and tax registration records. It is held to the expense policy and delegation records. The finance agent performs it. It writes the expense claim, payment and policy records."
export const e9_6_2: Element = {
  id: "9.6.2", level: 3, parent: E9_6,
  pcf_id: 10757,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: ExpenseClaim, words: "business costs that staff paid themselves" }, {
    parties: proposed([{ record: ExpenseClaim }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    reason: proposed([{ record: ExpenseClaim }, { record: Policy }], TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ExpenseClaim, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: Policy, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ExpensePolicyControl, source: E9 },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "request", ref: ExpenseClaimSubmitted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E10_4_9,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_8_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10880, name: "Establish and communicate expense reimbursement policies and approval limits"
// APQC PCF 8.0, element 10880, definition: "Explaining policies and procedures related to reimbursements requests by employees. Set policies regarding reimbursement process and amount limits etc. Inform employees."
// Ours, printed from the slots below, name: "Set the policy on what staff may claim back and how much"
// Ours, printed from the slots below, definition: "Set the policy on what staff may claim back and how much, so that every case of what staff may claim back and how much is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the expense claim record. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. It starts when a person submits an expense claim. It reads the people record. It is held to the delegation record. The finance agent performs it. It writes the policy record."
export const e9_6_2_1: Element = {
  id: "9.6.2.1", level: 4, parent: E9_6_2,
  pcf_id: 10880,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: ExpenseClaim, words: "what staff may claim back and how much" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: People, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: Delegation, source: E9_6_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10881, name: "Capture and report relevant tax data"
// APQC PCF 8.0, element 10881, definition: "Collecting and reporting all pertinent information regarding the taxes paid by the organization's employees."
// Ours, printed from the slots below, name: "Record the taxes on costs staff claim back"
// Ours, printed from the slots below, definition: "Record the taxes on costs staff claim back, so that the right tax on costs staff claim back is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the expense claim record. How much is owed is stated by the expense claim record. When it is filed and paid is stated by the tax registration record. The figure is proved by the expense claim record. The return is signed only by the decision rights record. It starts when a person submits an expense claim. It reads the expense claim, tax registration and ledger account records. It is held to the expense policy and delegation records. The finance agent performs it. It writes the expense claim record."
export const e9_6_2_2: Element = {
  id: "9.6.2.2", level: 4, parent: E9_6_2,
  pcf_id: 10881,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: ExpenseClaim, words: "costs staff claim back" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    amount: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    due: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    proof: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: TaxRegistration, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10882, name: "Approve reimbursements and advances"
// APQC PCF 8.0, element 10882, definition: "Permitting expense reimbursement requests from employees."
// Ours, printed from the slots below, name: "Make the decision about paying a claim or an advance that someone on staff asks for"
// Ours, printed from the slots below, definition: "Make the decision about paying a claim or an advance that someone on staff asks for, so that the choice about paying a claim or an advance that someone on staff asks for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the expense claim record. What could be chosen is stated by the expense claim record. The options are judged by the policy record. What is known about each option is stated by the expense claim record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the expense claim record. It starts when a person submits an expense claim. It reads the expense claim and people records. It is held to the expense policy and delegation records. The founder performs it. It writes the expense claim record."
export const e9_6_2_3: Element = {
  id: "9.6.2.3", level: 4, parent: E9_6_2,
  pcf_id: 10882,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ExpenseClaim, words: "paying a claim or an advance that someone on staff asks for" }, {
    question: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    options: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Policy }, TEMPLATE_DRAFT),
    evidence: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: ExpensePolicyControl, source: E9_6_2 },
    { ref: Delegation, source: E9_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10883, name: "Process reimbursements and advances"
// APQC PCF 8.0, element 10883, definition: "Paying for expense reimbursement requests from employees. (Follow Approve reimbursements and advances [10882] according to policies and conditions.)"
// Ours, printed from the slots below, name: "Pay each transaction for a staff claim or advance that was approved"
// Ours, printed from the slots below, definition: "Pay each transaction for a staff claim or advance that was approved, so that the money for a staff claim or advance that was approved moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the expense claim record and the payment record. How much is stated by the expense claim record. What entitles it is stated by the expense claim record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record and the delegation record. Where it is booked is stated by the journal entry record. It starts when a person submits an expense claim. It reads the expense claim, people and money account records. It is held to the expense policy record. The founder performs it. It writes the payment and expense claim records."
export const e9_6_2_4: Element = {
  id: "9.6.2.4", level: 4, parent: E9_6_2,
  pcf_id: 10883,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.39), content: proposed("pay", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a staff claim or advance that was approved" }, {
    parties: proposed([{ record: ExpenseClaim }, { record: Payment }], TEMPLATE_DRAFT),
    amount: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    reason: proposed({ record: ExpenseClaim }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: ExpenseClaim, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ExpenseClaim, place: "inside" },
    { record: People, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: ExpensePolicyControl, source: E9_6_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10884, name: "Manage personnel accounts"
// APQC PCF 8.0, element 10884, definition: "Maintaining accounts of individuals who are connected with business."
// Ours, printed from the slots below, name: "Keep the accounts for what each person was advanced and has claimed"
// Ours, printed from the slots below, definition: "Keep the accounts for what each person was advanced and has claimed, so that what came in and went out for what each person was advanced and has claimed can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the expense claim record and the payment record. What it stands at is nothing, because no computation yet adds up one person's advances and claims. It is agreed with the payment record. When it is closed is stated by nothing, because no record says when a person's balance is closed. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the payment record is written. It reads the people, expense claim, payment and ledger account records. It is held to the expense policy and delegation records. The finance agent performs it. It writes the expense claim record."
export const e9_6_2_5: Element = {
  id: "9.6.2.5", level: 4, parent: E9_6_2,
  pcf_id: 10884,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: People, words: "what each person was advanced and has claimed" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed([{ record: ExpenseClaim }, { record: Payment }], TEMPLATE_DRAFT),
    balance: proposed({ none: "no computation yet adds up one person's advances and claims" }, TEMPLATE_DRAFT),
    proof: proposed({ record: Payment }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a person's balance is closed" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ExpenseClaim, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: ExpenseClaim, place: "inside" },
    { record: Payment, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
