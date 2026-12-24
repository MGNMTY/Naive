import { E9_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TaxTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { TaxRegistration } from "../../../../../records/types/tax-registration.record.ts";

// APQC PCF 8.0, element 10874, name: "Process payables taxes"
// APQC PCF 8.0, element 10874, definition: "Filing the amount of taxes that a company owes as of the balance sheet date. Prepare tax returns, including the income tax filing for an individual or business entity from earnings."
// Ours, printed from the slots below, name: "Record the taxes on suppliers' bills"
// Ours, printed from the slots below, definition: "Record the taxes on suppliers' bills, so that the right tax on suppliers' bills is paid on time, and no more than is owed. Which authority it is owed to is stated by the tax registration record. What it is worked out on is stated by the invoice record. How much is owed is stated by the invoice record and the journal entry record. When it is filed and paid is stated by the tax registration record. The figure is proved by the invoice record. The return is signed only by the decision rights record. It starts when the invoice record is written. It reads the invoice and tax registration records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the journal entry record."
export const e9_6_1_6: Element = {
  id: "9.6.1.6", level: 4, parent: E9_6_1,
  pcf_id: 10874,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("record", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TaxTemplate, { of: Invoice, words: "suppliers' bills" }, {
    owed_to: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    base: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed([{ record: Invoice }, { record: JournalEntry }], TEMPLATE_DRAFT),
    due: proposed({ record: TaxRegistration }, TEMPLATE_DRAFT),
    proof: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: JournalEntry, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: TaxRegistration, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
