import { E9_2_3_4, E9_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, DelinquencyPolicyControl, FinanceAgent, Receivables, ReceivablesComputation } from "../../../../shared/owed.ts";
import { ActivityAssignments } from "../../../../../records/types/activity-assignments.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";

// APQC PCF 8.0, element 10805, name: "Analyze delinquent account balances"
// APQC PCF 8.0, element 10805, definition: "Examining balance statements of accountholders who failed to make required payments. Study or review the account details of customers' past payments when preparing negotiations policies."
// Ours, printed from the slots below, name: "Make the assessment of each overdue balance"
// Ours, printed from the slots below, definition: "Make the assessment of each overdue balance, so that whether each overdue balance is good enough is known from evidence, and something is done about it. What is looked at is stated by receivables, which activity 9.2.3.4 computes. It is held against the policy record and the invoice record. The evidence is stated by the invoice record, the payment record and the customer account record. What was found is stated by the collection decision. Who judges is stated by the activity assignments record. What is done about it is stated by the collection decision. It starts when an invoice passes its due date. It reads the receivables, invoice, payment and customer account records. It is held to the delinquency policy record. The finance agent performs it. It records the collection decision."
export const e9_2_4_2: Element = {
  id: "9.2.4.2", level: 4, parent: E9_2_4,
  pcf_id: 10805,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Receivables, words: "each overdue balance" }, {
    of: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    against: proposed([{ record: Policy }, { record: Invoice }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Invoice }, { record: Payment }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    found: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
    by: proposed({ record: ActivityAssignments }, TEMPLATE_DRAFT),
    next: proposed({ decision: CollectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CollectionDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Receivables, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DelinquencyPolicyControl, source: E9_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
