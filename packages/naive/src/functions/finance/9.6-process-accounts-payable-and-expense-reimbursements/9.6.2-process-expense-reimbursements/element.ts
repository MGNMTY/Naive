import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_9 } from "../../../assets/handles.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9, E9_3_2, E9_3_4, E9_6, E9_7_2 } from "../../handles.ts";
import { E7_7_1 } from "../../../human-capital/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { ExpensePolicyControl, FinanceAgent } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../../records/types/expense-claim.record.ts";
import { JournalEntry } from "../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../records/types/payment.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { TaxRegistration } from "../../../../records/types/tax-registration.record.ts";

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
