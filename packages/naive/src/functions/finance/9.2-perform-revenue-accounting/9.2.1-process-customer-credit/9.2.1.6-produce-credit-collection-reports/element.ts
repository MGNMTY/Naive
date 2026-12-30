import { E9_2_1, E9_2_1_3, E9_2_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, PROGRAM_SLOTS, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CollectionDecision, CreditAndCollectionReportDocument, CreditDecision, CreditScoreComputation, FinanceAgent, Receivables, ReceivablesComputation } from "../../../../shared/owed.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DocumentCatalog } from "../../../../../records/types/document-catalog.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { LegalMatter } from "../../../../../records/types/legal-matter.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";

// APQC PCF 8.0, element 10792, name: "Produce credit/collection reports"
// APQC PCF 8.0, element 10792, definition: "Preparing account payable reports about payments to be made according to accounting rules and principles, and providing the reports to management."
// Ours, printed from the slots below, name: "Prepare the report on credit given and money still to collect"
// Ours, printed from the slots below, definition: "Prepare the report on credit given and money still to collect, so that its readers know how credit given and money still to collect stands, and can trust the figures without asking again. Who reads it is stated by the document catalog record. What they decide with it is stated by the document catalog record, the credit decision and the collection decision. The period it covers is stated by the credit and collection report record. What it says is stated by the credit and collection report record. Its figures come from receivables, which activity 9.2.3.4 computes, credit score, which activity 9.2.1.3 computes and the credit decision. When it is due is stated by nothing, because no record says when the credit and collection report is due. Who stands behind it is stated by the element owners record. It starts when the decision record record is written. It reads the invoice, payment, decision record, journal entry, legal matter and customer records. It is held to the policy and decision rights records. The finance agent performs it. It compiles credit and collection report."
export const e9_2_1_6: Element = {
  id: "9.2.1.6", level: 4, parent: E9_2_1,
  pcf_id: 10792,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Receivables, words: "credit given and money still to collect" }, {
    readers: proposed({ record: DocumentCatalog }, TEMPLATE_DRAFT),
    decides: proposed([{ record: DocumentCatalog }, { decision: CreditDecision }, { decision: CollectionDecision }], TEMPLATE_DRAFT),
    period: proposed({ record: CreditAndCollectionReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: CreditAndCollectionReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ReceivablesComputation, from: E9_2_3_4 }, { computed: CreditScoreComputation, from: E9_2_1_3 }, { decision: CreditDecision }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when the credit and collection report is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CreditAndCollectionReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: DecisionRecord, place: "inside" },
    { record: JournalEntry, place: "inside" },
    { record: LegalMatter, place: "inside" },
    { record: Customer, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
