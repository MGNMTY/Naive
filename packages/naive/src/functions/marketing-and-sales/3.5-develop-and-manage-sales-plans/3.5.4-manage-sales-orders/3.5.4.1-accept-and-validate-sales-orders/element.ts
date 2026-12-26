import { E3_5_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { OrderTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { LoyaltyEntry } from "../../../../../records/types/loyalty-entry.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { ReturnAuthorisation } from "../../../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10194, name: "Accept and validate sales orders"
// APQC PCF 8.0, element 10194, definition: "Receiving and confirming orders from customers. Verify that no extra expenses have to be disbursed on part of the organization for labor or inventory when processing the order."
// Ours, printed from the slots below, name: "Accept each order for products or services a customer has just asked for"
// Ours, printed from the slots below, definition: "Accept each order for products or services a customer has just asked for, so that what was ordered of products or services a customer has just asked for arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record and the relationship record. What is ordered, and how much, is stated by the sales order record and the quote record. What it costs is stated by the sales order record and the quote record. Where and by when it arrives is stated by the sales order record. Its progress is stated by the sales order record. What happens when it is late, wrong or sent back is stated by the customer contract record and the return authorisation record. It starts when a customer accepts a quote or a customer places an order directly. It reads the quote, opportunity, customer contract, relationship and obligation records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The founder performs it. It writes the sales order and relationship records."
export const e3_5_4_1: Element = {
  id: "3.5.4.1", level: 4, parent: E3_5_4,
  pcf_id: 10194,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("accept", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "products or services a customer has just asked for" }, {
    parties: proposed([{ record: SalesOrder }, { record: Relationship }], TEMPLATE_DRAFT),
    items: proposed([{ record: SalesOrder }, { record: Quote }], TEMPLATE_DRAFT),
    price: proposed([{ record: SalesOrder }, { record: Quote }], TEMPLATE_DRAFT),
    delivery: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: Contract }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: LoyaltyEntry, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Contract, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E3_5_4 },
    { ref: OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl, source: E3_5_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
