import { E9_2_3, E9_2_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, CreditDecision, FinanceAgent, Receivables, ReceivablesComputation } from "../../../../shared/owed.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10802, name: "Prepare AR reports"
// APQC PCF 8.0, element 10802, definition: "Preparing reports that detail balances due or what to collect from customers at a certain point in time."
// Ours, printed from the slots below, name: "Prepare the report on each unpaid bill and its age"
// Ours, printed from the slots below, definition: "Prepare the report on each unpaid bill and its age, so that its readers know how each unpaid bill and its age stands, and can trust the figures without asking again. Who reads it is stated by nothing, because no record says who reads the list of unpaid bills. What they decide with it is stated by the collection decision and the credit decision. The period it covers is stated by receivables, which activity 9.2.3.4 computes. What it says is stated by receivables, which activity 9.2.3.4 computes. Its figures come from the invoice record and the payment record. When it is due is stated by nothing, because it is worked out again each time it is read. Who stands behind it is stated by the element owners record. It starts when the payment record is written. It reads the invoice, payment and journal entry records. It is held to the AR policy record. The finance agent performs it. It computes receivables."
export const e9_2_3_4: Element = {
  id: "9.2.3.4", level: 4, parent: E9_2_3,
  pcf_id: 10802,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ReportTemplate, { of: Invoice, words: "each unpaid bill and its age" }, {
    readers: proposed({ none: "no record says who reads the list of unpaid bills" }, TEMPLATE_DRAFT),
    decides: proposed([{ decision: CollectionDecision }, { decision: CreditDecision }], TEMPLATE_DRAFT),
    period: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    content: proposed({ computed: ReceivablesComputation, from: E9_2_3_4 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    due: proposed({ none: "it is worked out again each time it is read" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Receivables, type: "computed", place: "inside", by: ReceivablesComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: JournalEntry, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
