import { E9_6_1, E9_6_1_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, Payables, PayablesComputation } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10877, name: "Respond to AP inquiries"
// APQC PCF 8.0, element 10877, definition: "Clarifying or address queries relating to the particulars of AP such as date, discounts, amount, and installments. Coordinate with concerned parties about the fulfillment of bills payable."
// Ours, printed from the slots below, name: "Answer each request for news of a supplier's bill or its payment"
// Ours, printed from the slots below, definition: "Answer each request for news of a supplier's bill or its payment, so that whoever asks for news of a supplier's bill or its payment gets a fair answer in time. Who asks is stated by the supplier record. What is asked is stated by the interaction record. What entitles them to it is stated by the invoice record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because no record sets how soon a supplier is answered. The answer, and why, is stated by payables, which activity 9.6.1.7 computes and the payment record. It starts when the invoice record is written or the payment record is written. It reads the interaction, invoice, payment and supplier records. It is held to the decision rights and delegation records. The founder performs it. It writes the request record. It computes payables."
export const e9_6_1_9: Element = {
  id: "9.6.1.9", level: 4, parent: E9_6_1,
  pcf_id: 10877,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Invoice, words: "news of a supplier's bill or its payment" }, {
    asker: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    asked: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record sets how soon a supplier is answered" }, TEMPLATE_DRAFT),
    answer: proposed([{ computed: PayablesComputation, from: E9_6_1_7 }, { record: Payment }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Request, type: "stored", place: "inside" },
    { record: Payables, type: "computed", place: "inside", by: PayablesComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored", "computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Interaction, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
