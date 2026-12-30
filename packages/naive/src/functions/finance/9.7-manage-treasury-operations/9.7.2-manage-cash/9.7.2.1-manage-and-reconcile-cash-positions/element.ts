import { E9_7_2, E9_7_2_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, MoneySummaryComputation } from "../../../../shared/owed.ts";
import { AccountReconciliation } from "../../../../../records/types/account-reconciliation.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10893, name: "Manage and reconcile cash positions"
// APQC PCF 8.0, element 10893, definition: "Correcting cash differences in the books of accounts. Make optimum utilization of funds available in the business. Check for differences to rectify."
// Ours, printed from the slots below, name: "Reconcile the accounts for cash in the bank"
// Ours, printed from the slots below, definition: "Reconcile the accounts for cash in the bank, so that what came in and went out for cash in the bank can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the money account record and the ledger account record. What is posted to it is stated by the payment record. What it stands at is money summary, which activity 9.7.2.1 computes. It is agreed with the connection record. When it is closed is stated by nothing, because no record says when a bank account is closed for a period. Who may post to it is stated by nothing, because no decision right covers who may post an entry. It starts when the bank sync runs, the intake of a new business is finished or a cash line crosses a threshold. It reads the connection, money account and payment records. It is held to the treasury policy and decision rights records. The finance agent performs it. It writes the money account and account reconciliation records. It computes money summary."
export const e9_7_2_1: Element = {
  id: "9.7.2.1", level: 4, parent: E9_7_2,
  pcf_id: 10893,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.59), content: proposed("reconcile", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: MoneyAccount, words: "cash in the bank" }, {
    holds: proposed([{ record: MoneyAccount }, { record: LedgerAccount }], TEMPLATE_DRAFT),
    entries: proposed({ record: Payment }, TEMPLATE_DRAFT),
    balance: proposed({ computed: MoneySummaryComputation, from: E9_7_2_1 }, TEMPLATE_DRAFT),
    proof: proposed({ record: Connection }, TEMPLATE_DRAFT),
    closed: proposed({ none: "no record says when a bank account is closed for a period" }, TEMPLATE_DRAFT),
    keeper: proposed({ none: "no decision right covers who may post an entry" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: MoneyAccount, type: "stored", place: "inside" },
    { record: MoneySummary, type: "computed", place: "inside", by: MoneySummaryComputation },
    { record: AccountReconciliation, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: MoneyAccount, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
