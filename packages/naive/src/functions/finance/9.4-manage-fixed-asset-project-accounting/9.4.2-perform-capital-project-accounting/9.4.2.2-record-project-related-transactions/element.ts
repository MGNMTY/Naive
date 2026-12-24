import { E9_4_2, E9_4_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { LedgerAccountTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapitalProjectSpendComputation, FinanceAgent } from "../../../../shared/owed.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";

// APQC PCF 8.0, element 10849, name: "Record project-related transactions"
// APQC PCF 8.0, element 10849, definition: "Noting every transaction during a project in a common financial database. Document all transactions associated with any project. Maintain a centralized repository of all such financial data."
// Ours, printed from the slots below, name: "Post to the accounts for each project's costs"
// Ours, printed from the slots below, definition: "Post to the accounts for each project's costs, so that what came in and went out for each project's costs can be added up, and agrees with the evidence. What kind of amount it gathers is stated by the ledger account record. What is posted to it is stated by the journal entry record. What it stands at is capital project spend, which activity 9.4.2.3 computes. It is agreed with the purchase order record, the invoice record and the payment record. When it is closed is stated by the project record. Who may post to it is stated by the permission record. It starts when the ledger account record is written. It reads the project, purchase order, invoice, payment and ledger account records. The finance agent performs it. It writes the journal entry record."
export const e9_4_2_2: Element = {
  id: "9.4.2.2", level: 4, parent: E9_4_2,
  pcf_id: 10849,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.52), content: proposed("post to", TEMPLATE_DRAFT) },
  object: proposed(objectOf(LedgerAccountTemplate, { of: Project, words: "each project's costs" }, {
    holds: proposed({ record: LedgerAccount }, TEMPLATE_DRAFT),
    entries: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    balance: proposed({ computed: CapitalProjectSpendComputation, from: E9_4_2_3 }, TEMPLATE_DRAFT),
    proof: proposed([{ record: PurchaseOrder }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    closed: proposed({ record: Project }, TEMPLATE_DRAFT),
    keeper: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Invoice, place: "inside" },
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
