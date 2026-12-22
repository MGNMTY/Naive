// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E9, E9_3_4, E9_7, E9_7_3 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CostTemplate, LedgerAccountTemplate, ReportTemplate, TransactionTemplate } from "../../metamodel/head-nouns.ts";
import { Artifact } from "../../../records/types/artifact.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const TreasuryPolicyControl = owed("treasury-policy", "control", "a rule the function views name, with no module yet", "treasury policy");
const InHouseAccountStatementDocument = owed("in-house-account-statement", "document-kind", "a document kind with no module yet", "in-house account statement");
const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PeriodEnded = owed("period-ended", "trigger", "a schedule with no module yet", "a period ends");
const SecondLegalEntityAdded = owed("second-legal-entity-added", "trigger", "an event with no module yet", "a second legal entity is added");

// APQC PCF 8.0, element 10760, name: "Manage in-house bank accounts"
// APQC PCF 8.0, element 10760, definition: "Managing financial services provided by an in-house bank structure in the corporation that is operating like a commercial bank."
// Ours, printed from the slots below, name: "Run the accounts for money that companies in the group keep with the parent company"
// Ours, printed from the slots below, definition: "Run the accounts for money that companies in the group keep with the parent company, so that what came in and went out for money that companies in the group keep with the parent company can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record and the money account record. What is posted to it is stated by the payment record and the journal entry record. What it stands at is the in-house account statement record. It is agreed with the journal entry record. When it is closed is stated by nothing, because no record says when these accounts are closed for a period. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when a second legal entity is added or a period ends. It reads the money account, ledger account and payment records. It is held to the treasury policy record. The finance agent performs it. It writes the money account, payment and journal entry records. It compiles in-house account statement."
export const e9_7_3: Element = {
  id: "9.7.3", level: 3, parent: E9_7,
  pcf_id: 10760,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "money that companies in the group keep with the parent company" }, {
    holds: proposed([{ record: LedgerAccount }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    entries: proposed([{ record: Payment }, { record: JournalEntry }], TEMPLATE_DRAFT),
    balance: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    proof: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when these accounts are closed for a period" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
    { record: JournalEntry, type: "stored", place: "inside" },
    { record: InHouseAccountStatementDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9 }], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SecondLegalEntityAdded },
    { kind: "schedule", ref: PeriodEnded },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E9_3_4,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10901, name: "Manage in-house bank accounts for subsidiaries"
// APQC PCF 8.0, element 10901, definition: "Maintaining subsidiaries' company accounts opened with bank inside the corporation. Manage different financial services provided by in-house bank structure for parent companies' subsidiaries or branches."
// Ours, printed from the slots below, name: "Open and keep the accounts for each subsidiary that banks with the parent company"
// Ours, printed from the slots below, definition: "Open and keep the accounts for each subsidiary that banks with the parent company, so that what came in and went out for each subsidiary that banks with the parent company can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record and the money account record. What is posted to it is stated by the payment record. What it stands at is the in-house account statement record. It is agreed with the journal entry record. When it is closed is stated by the money account record. Who may post to it is stated by nothing, because no record says who may post to a subsidiary's account. It starts when a second legal entity is added or a period ends. It reads the money account and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the money account record."
export const e9_7_3_1: Element = {
  id: "9.7.3.1", level: 4, parent: E9_7_3,
  pcf_id: 10901,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("open and keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "each subsidiary that banks with the parent company" }, {
    holds: proposed([{ record: LedgerAccount }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    entries: proposed({ record: Payment }, TEMPLATE_DRAFT),
    balance: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    proof: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    closed: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no record says who may post to a subsidiary's account" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MoneyAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10902, name: "Manage and facilitate inter-company borrowing transactions"
// APQC PCF 8.0, element 10902, definition: "Arranging loans for subsidiaries from in-house banks."
// Ours, printed from the slots below, name: "Arrange each transaction for a loan between two companies in the group"
// Ours, printed from the slots below, definition: "Arrange each transaction for a loan between two companies in the group, so that the money for a loan between two companies in the group moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the ledger account record. How much is stated by the journal entry record. What entitles it is stated by the contract record. When it is due, and when it moved, is stated by the journal entry record and the contract record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the money account record is written. It reads the money account and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the journal entry record."
export const e9_7_3_2: Element = {
  id: "9.7.3.2", level: 4, parent: E9_7_3,
  pcf_id: 10902,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("arrange", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: JournalEntry, words: "a loan between two companies in the group" }, {
    parties: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    amount: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    reason: proposed({ record: Contract }, TEMPLATE_DRAFT),
    date: proposed([{ record: JournalEntry }, { record: Contract }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10903, name: "Manage centralized outgoing payments on behalf of subsidiaries"
// APQC PCF 8.0, element 10903, definition: "Handling payments made for subsidiaries by parent company."
// Ours, printed from the slots below, name: "Pay each transaction for a subsidiary's bill paid by the parent company"
// Ours, printed from the slots below, definition: "Pay each transaction for a subsidiary's bill paid by the parent company, so that the money for a subsidiary's bill paid by the parent company moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the money account record is written. It reads the payment and money account records. It is held to the treasury policy record. The founder performs it. It writes the payment record."
export const e9_7_3_3: Element = {
  id: "9.7.3.3", level: 4, parent: E9_7_3,
  pcf_id: 10903,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("pay", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a subsidiary's bill paid by the parent company" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10904, name: "Manage central incoming payments on behalf of subsidiaries"
// APQC PCF 8.0, element 10904, definition: "Handling payments received by parent company for subsidiaries."
// Ours, printed from the slots below, name: "Receive each transaction for a sum the parent company collects for a subsidiary"
// Ours, printed from the slots below, definition: "Receive each transaction for a sum the parent company collects for a subsidiary, so that the money for a sum the parent company collects for a subsidiary moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record. How much is stated by the payment record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the payment record. It is approved by nothing, because only money going out needs approval. Where it is booked is stated by the journal entry record. It starts when the money account record is written. It reads the payment and money account records. It is held to the treasury policy record. The finance agent performs it. It writes the payment record."
export const e9_7_3_4: Element = {
  id: "9.7.3.4", level: 4, parent: E9_7_3,
  pcf_id: 10904,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("receive", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Payment, words: "a sum the parent company collects for a subsidiary" }, {
    parties: proposed({ record: Payment }, TEMPLATE_DRAFT),
    amount: proposed({ record: Payment }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "only money going out needs approval" }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Payment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10905, name: "Manage internal payments and netting transactions"
// APQC PCF 8.0, element 10905, definition: "Taking care of all business outflows and recording as whole. Manage making all payments for the organization and its units or subsidiaries. Track in books of accounts of parent company."
// Ours, printed from the slots below, name: "Settle each transaction for what is left after companies in the group set off what they owe each other"
// Ours, printed from the slots below, definition: "Settle each transaction for what is left after companies in the group set off what they owe each other, so that the money for what is left after companies in the group set off what they owe each other moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the payment record and the ledger account record. How much is stated by the journal entry record. What entitles it is stated by the payment record. When it is due, and when it moved, is stated by the journal entry record. It is approved by nothing, because no record says who approves setting these sums off. Where it is booked is stated by the journal entry record. It starts when the payment record is written or the money account record is written. It reads the payment, money account and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the journal entry record."
export const e9_7_3_5: Element = {
  id: "9.7.3.5", level: 4, parent: E9_7_3,
  pcf_id: 10905,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: JournalEntry, words: "what is left after companies in the group set off what they owe each other" }, {
    parties: proposed([{ record: Payment }, { record: LedgerAccount }], TEMPLATE_DRAFT),
    amount: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    reason: proposed({ record: Payment }, TEMPLATE_DRAFT),
    date: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no record says who approves setting these sums off" }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Payment, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10906, name: "Calculate interest and fees for in-house bank accounts"
// APQC PCF 8.0, element 10906, definition: "Computing all expenses paid to and receivables collected over the organization's banking activity. Calculate all charges and receivables, towards interest, fees, and any other payments over its own bank accounts. Record transactions in the books of accounts."
// Ours, printed from the slots below, name: "Work out the cost of banking with the parent company"
// Ours, printed from the slots below, definition: "Work out the cost of banking with the parent company, so that the business knows what banking with the parent company really takes, and whether it is worth it. The amount is stated by the journal entry record. What makes it go up or down is stated by the policy record and the money account record. What it buys is stated by the money account record. What it is charged to is stated by the ledger account record. What is done about it is stated by nothing, because the design posts the charge and names no one who acts on it. It starts when the money account record is written or the payment record is written. It reads the money account, payment, journal entry and ledger account records. It is held to the treasury policy record. The finance agent performs it. It writes the journal entry record."
export const e9_7_3_6: Element = {
  id: "9.7.3.6", level: 4, parent: E9_7_3,
  pcf_id: 10906,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.36), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CostTemplate, { of: JournalEntry, words: "banking with the parent company" }, {
    amount: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    cause: proposed([{ record: Policy }, { record: MoneyAccount }], TEMPLATE_DRAFT),
    buys: proposed({ record: MoneyAccount }, TEMPLATE_DRAFT),
    charged_to: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    answer: proposed({ none: "the design posts the charge and names no one who acts on it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TreasuryPolicyControl, source: E9_7_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10907, name: "Provide account statements for in-house bank accounts"
// APQC PCF 8.0, element 10907, definition: "Facilitating account statements for all in-house banking activity."
// Ours, printed from the slots below, name: "Send the report on each subsidiary's account with the parent company"
// Ours, printed from the slots below, definition: "Send the report on each subsidiary's account with the parent company, so that its readers know how each subsidiary's account with the parent company stands, and can trust the figures without asking again. Who reads it is stated by the artifact record. What they decide with it is stated by nothing, because the design does not say what a subsidiary decides with its statement. The period it covers is stated by the in-house account statement record. What it says is stated by the in-house account statement record. Its figures come from the money account record, the payment record and the journal entry record. When it is due is stated by nothing, because no record sets when a statement is due. Who stands behind it is stated by the artifact record. It starts when the money account record is written, the payment record is written or the journal entry record is written. It reads the money account, payment and journal entry records. It is held to the treasury policy record. The finance agent performs it. It compiles in-house account statement."
export const e9_7_3_7: Element = {
  id: "9.7.3.7", level: 4, parent: E9_7_3,
  pcf_id: 10907,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: MoneyAccount, words: "each subsidiary's account with the parent company" }, {
    readers: proposed({ record: Artifact }, TEMPLATE_DRAFT),
    decides: proposed({ none: "the design does not say what a subsidiary decides with its statement" }, TEMPLATE_DRAFT),
    period: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: InHouseAccountStatementDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: MoneyAccount }, { record: Payment }, { record: JournalEntry }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets when a statement is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Artifact }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InHouseAccountStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
