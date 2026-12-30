import { E6_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, RefundDecision } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10364, name: "Authorize return"
// APQC PCF 8.0, element 10364, definition: "Approving and carrying forward the requests by the customers to return the product. This is part of the process of returning a product in order to receive a refund, replacement, or repair during the product's warranty period."
// Ours, printed from the slots below, name: "Decide each request for permission to return goods"
// Ours, printed from the slots below, definition: "Decide each request for permission to return goods, so that whoever asks for permission to return goods gets a fair answer in time. Who asks is stated by the return authorisation record. What is asked is stated by the return authorisation record and the support case record. What entitles them to it is stated by the support policy record and the sales order record. Who may answer it is stated by the decision rights record. By when it is answered is stated by the support policy record. The answer, and why, is stated by the return authorisation record and the refund decision. It starts when a customer asks to return goods. It reads the support case, support policy, sales order, product and relationship records. It is held to the support policy and decision rights records. The founder performs it. It writes the return authorisation and returned item records. It records the refund decision."
export const e6_2_4_1: Element = {
  id: "6.2.4.1", level: 4, parent: E6_2_4,
  pcf_id: 10364,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ReturnAuthorisation, words: "permission to return goods" }, {
    asker: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
    asked: proposed([{ record: ReturnAuthorisation }, { record: SupportCase }], TEMPLATE_DRAFT),
    entitled: proposed([{ record: SupportPolicy }, { record: SalesOrder }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    answer: proposed([{ record: ReturnAuthorisation }, { decision: RefundDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ReturnAuthorisation, type: "stored", place: "inside" },
    { record: RefundDecision, type: "stored", place: "inside" },
    { record: ReturnedItem, type: "stored", place: "inside" },
  ],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportCase, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Product, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: SupportPolicy, source: E6_2_4 },
    { ref: DecisionRights, source: E6_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
