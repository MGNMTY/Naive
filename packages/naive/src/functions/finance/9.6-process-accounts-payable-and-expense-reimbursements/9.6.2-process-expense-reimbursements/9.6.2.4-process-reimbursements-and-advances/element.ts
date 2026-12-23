import { E9_6_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ExpensePolicyControl, Founder } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { ExpenseClaim } from "../../../../../records/types/expense-claim.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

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
