import { E9_6_1, E9_6_1_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { EInvoicingRequest, FinanceAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10870, name: "Maintain/Manage electronic commerce"
// APQC PCF 8.0, element 10870, definition: "Tracking all online transactions."
// Ours, printed from the slots below, name: "Raise each request for a link that brings suppliers' bills in electronically"
// Ours, printed from the slots below, definition: "Raise each request for a link that brings suppliers' bills in electronically, so that whoever asks for a link that brings suppliers' bills in electronically gets a fair answer in time. Who asks is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises. What is asked is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises. What entitles them to it is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises. Who may answer it is stated by nothing, because a request names what it wants and not the person who answers it. By when it is answered is stated by nothing, because a request has no field for when an answer is needed. The answer, and why, is stated by a request to connect a supplier's e-invoicing that activity 9.6.1.2 raises and the connection record. It starts when a bill arrives or a bill falls due. It reads the supplier and connection records. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to connect a supplier's e-invoicing."
export const e9_6_1_2: Element = {
  id: "9.6.1.2", level: 4, parent: E9_6_1,
  pcf_id: 10870,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Connection, words: "a link that brings suppliers' bills in electronically" }, {
    asker: proposed({ request: EInvoicingRequest, raised_by: E9_6_1_2 }, TEMPLATE_DRAFT),
    asked: proposed({ request: EInvoicingRequest, raised_by: E9_6_1_2 }, TEMPLATE_DRAFT),
    entitled: proposed({ request: EInvoicingRequest, raised_by: E9_6_1_2 }, TEMPLATE_DRAFT),
    answered_by: proposed({ none: "a request names what it wants and not the person who answers it" }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request has no field for when an answer is needed" }, TEMPLATE_DRAFT),
    answer: proposed([{ request: EInvoicingRequest, raised_by: E9_6_1_2 }, { record: Connection }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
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
