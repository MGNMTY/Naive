import { E9_3_2_8, E9_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ChangeTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TrialBalanceComputation } from "../../../../shared/owed.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10879, name: "Adjust accounting records"
// APQC PCF 8.0, element 10879, definition: "Rectifying for alterations occurred in accounts while recording."
// Ours, printed from the slots below, name: "Make each change to a ledger entry for a bill or payment that was posted wrong"
// Ours, printed from the slots below, definition: "Make each change to a ledger entry for a bill or payment that was posted wrong, so that a ledger entry for a bill or payment that was posted wrong is altered on purpose, and what depended on the old way still works. What is altered is stated by the journal entry record. Why it is made is stated by the journal entry record. Whom and what it touches is stated by the ledger account record, the invoice record and the payment record. What could go wrong is stated by nothing, because no record says what a correction could upset. How it is undone is stated by the journal entry record. It is approved by nothing, because no decision right covers correcting an entry. That it took hold is shown by trial balance, which activity 9.3.2.8 computes. It starts when the invoice record is written or the payment record is written. It reads the journal entry, invoice and payment records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the journal entry record."
export const e9_6_1_11: Element = {
  id: "9.6.1.11", level: 4, parent: E9_6_1,
  pcf_id: 10879,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: JournalEntry, words: "a ledger entry for a bill or payment that was posted wrong" }, {
    from_to: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    reason: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    touches: proposed([{ record: LedgerAccount }, { record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what a correction could upset" }, TEMPLATE_DRAFT),
    back: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
    approved_by: proposed({ none: "no decision right covers correcting an entry" }, TEMPLATE_DRAFT),
    done: proposed({ computed: TrialBalanceComputation, from: E9_3_2_8 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: JournalEntry, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
