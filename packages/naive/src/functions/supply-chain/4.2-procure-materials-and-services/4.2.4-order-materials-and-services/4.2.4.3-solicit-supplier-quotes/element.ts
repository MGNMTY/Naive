import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, SourcingPolicyAndItsControlsControl } from "../../../../shared/owed.ts";
import { E4_2_4 } from "../../../handles.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { RequestForQuotation } from "../../../../../records/types/request-for-quotation.record.ts";
import { Requisition } from "../../../../../records/types/requisition.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10294, name: "Solicit supplier quotes"
// APQC PCF 8.0, element 10294, definition: "Requesting quotes from suppliers. Use a request for quotation (RFQ) to invite suppliers into a bidding process for specific products/services."
// Ours, printed from the slots below, name: "Send each request for a supplier's price on an approved purchase"
// Ours, printed from the slots below, definition: "Send each request for a supplier's price on an approved purchase, so that whoever asks for a supplier's price on an approved purchase gets a fair answer in time. Who asks is stated by the requisition record. What is asked is stated by the quote record. What entitles them to it is stated by the requisition record. Who may answer it is stated by the supplier record. By when it is answered is stated by the quote record. The answer, and why, is stated by the quote record and the requisition record. It starts when a requisition is raised, a supplier confirms a date, a supplier misses a date, a receipt arrives or an invoice arrives. It reads the requisition and supplier records. It is held to the sourcing policy and its controls record. The founder performs it. It writes the request for quotation and requisition records."
export const e4_2_4_3: Element = {
  id: "4.2.4.3", level: 4, parent: E4_2_4,
  pcf_id: 10294,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Quote, words: "a supplier's price on an approved purchase" }, {
    asker: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: Quote }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    due: proposed({ record: Quote }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Quote }, { record: Requisition }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: RequestForQuotation, type: "stored", place: "inside" }, { record: Requisition, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requisition, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: SourcingPolicyAndItsControlsControl, source: E4_2_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
