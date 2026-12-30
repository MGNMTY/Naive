import { E9_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder } from "../../../../shared/owed.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Venture } from "../../../../../records/types/venture.record.ts";

// APQC PCF 8.0, element 10796, name: "Transmit billing data to customers"
// APQC PCF 8.0, element 10796, definition: "Providing information to customers about purchases made by them. Communicate the details of purchases. Provide customers with a copy of details for their reference."
// Ours, printed from the slots below, name: "Send the communication about a bill that is ready to pay"
// Ours, printed from the slots below, definition: "Send the communication about a bill that is ready to pay, so that the people a bill that is ready to pay matters to know what they need to know, in time to use it. Whom it is for is stated by the customer account record. What it says is stated by the invoice record. In whose name it is sent is stated by the venture record. Where and when it reaches them is stated by the connection record. What it changed is seen from the payment record. It goes out only once approved by the decision rights record. It starts when a sale is won, a service milestone is accepted or a billing period ends. It reads the invoice and customer records. The founder performs it. It writes the invoice record."
export const e9_2_2_3: Element = {
  id: "9.2.2.3", level: 4, parent: E9_2_2,
  pcf_id: 10796,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Invoice, words: "a bill that is ready to pay" }, {
    audience: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    message: proposed({ record: Invoice }, TEMPLATE_DRAFT),
    sender: proposed({ record: Venture }, TEMPLATE_DRAFT),
    channel: proposed({ record: Connection }, TEMPLATE_DRAFT),
    effect: proposed({ record: Payment }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Customer, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
