import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TransactionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_4_3, E5_4_3_2 } from "../../../handles.ts";
import { BillFinalAmountRequest, ServiceDeliveryAgent } from "../../../../shared/owed.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../../../records/types/journal-entry.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";

// APQC PCF 8.0, element 20079, name: "Complete/finalize financial management activities"
// APQC PCF 8.0, element 20079, definition: "Ensuring all payments are received and all activates therein are completed."
// Ours, printed from the slots below, name: "Settle each transaction for a finished service"
// Ours, printed from the slots below, definition: "Settle each transaction for a finished service, so that the money for a finished service moves once, to the right party, for a reason anyone can check. Who pays, and who is paid, is stated by the invoice record. How much is stated by a request to bill final amount that activity 5.4.3.2 raises and the invoice record. What entitles it is stated by the customer contract record and the service engagement record. When it is due, and when it moved, is stated by the invoice record and the payment record. It is approved only by the decision rights record. Where it is booked is stated by the journal entry record. It starts when the service engagement record is written. It reads the service engagement and invoice records. It is held to the function switch and decision rights records. The service delivery agent performs it. It raises a request to bill final amount."
export const e5_4_3_2: Element = {
  id: "5.4.3.2", level: 4, parent: E5_4_3,
  pcf_id: 20079,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.46), content: proposed("settle", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TransactionTemplate, { of: Invoice, words: "a finished service" }, {
    parties: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    amount: proposed([{ request: BillFinalAmountRequest, raised_by: E5_4_3_2 }, { record: Invoice }], TEMPLATE_DRAFT),
    reason: proposed([{ record: Contract }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    date: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    booked: proposed({ record: JournalEntry }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BillFinalAmountRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ServiceEngagement, place: "inside" },
    { record: Invoice, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
