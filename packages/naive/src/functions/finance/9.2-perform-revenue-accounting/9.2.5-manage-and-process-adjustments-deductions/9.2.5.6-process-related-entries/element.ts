import { E9_2_5, E9_3_2_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AdjustmentDecision, FinanceAgent, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";

// APQC PCF 8.0, element 10814, name: "Process related entries"
// APQC PCF 8.0, element 10814, definition: "Recording business transactions as they occur in order to provide a balanced accounts for financial reporting."
// Ours, printed from the slots below, name: "Post to the accounts for money taken off customers' bills"
// Ours, printed from the slots below, definition: "Post to the accounts for money taken off customers' bills, so that what came in and went out for money taken off customers' bills can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is trial balance, which activity 9.3.2.8 computes. It is agreed with the adjustment decision and the invoice record. When it is closed is stated by nothing, because no record says when a period is closed to new entries. Who may post to it is stated by the permission record. It starts when the decision record record is written or the invoice record is written. It reads the decision record, invoice and payment records. It is held to the policy record. The finance agent performs it. It writes the journal entry record."
export const e9_2_5_6: Element = {
  id: "9.2.5.6", level: 4, parent: E9_2_5,
  pcf_id: 10814,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Invoice, words: "money taken off customers' bills" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
    proof: proposed([{ decision: AdjustmentDecision }, { record: Invoice }], TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a period is closed to new entries" }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: DecisionRecord, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("provide a balanced accounts for financial reporting", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
