import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9_1_5, E9_2_3, E9_2_4, E9_3_2 } from "../../../finance/handles.ts";
import { E3, E3_3_5, E3_5 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { OrderTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { Availability, AvailabilityComputation, FulfilOrderRequest, MarketingAndSalesAgent, OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl } from "../../../shared/owed.ts";
import { E4_1_4, E4_3_1, E4_3_2, E4_4_3, E4_4_4 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CustomerAccount } from "../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { LoyaltyEntry } from "../../../../records/types/loyalty-entry.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Quote } from "../../../../records/types/quote.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const QuoteAccepted = owed("quote-accepted", "trigger", "an event with no module yet", "a customer accepts a quote");
const OrderPlacedDirectly = owed("order-placed-directly", "trigger", "an event with no module yet", "a customer places an order directly");

// APQC PCF 8.0, element 10185, name: "Manage sales orders"
// APQC PCF 8.0, element 10185, definition: "Taking, receiving, processing, and acknowledging new customer orders or amendments to outstanding customer orders. Monitoring status from order receipt to customer delivery/customer invoicing."
// Ours, printed from the slots below, name: "Manage each order for the business's products and services"
// Ours, printed from the slots below, definition: "Manage each order for the business's products and services, so that what was ordered of the business's products and services arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the sales order record. Where and by when it arrives is stated by the sales order record. Its progress is stated by the sales order record and the service engagement record. What happens when it is late, wrong or sent back is stated by the contract record and the return authorisation record. It starts when a customer accepts a quote or a customer places an order directly. It reads the quote, opportunity, contract, customer account, product, service offer, service engagement, obligation, inventory item and process records. It is held to the decision rights record and the rule that only a person accepts an order or commits a relationship. The marketing and sales agent performs it. It writes the sales order, customer account, relationship, interaction, request and loyalty entry records. It raises a request to fulfil order. It computes availability."
export const e3_5_4: Element = {
  id: "3.5.4", level: 3, parent: E3_5,
  pcf_id: 10185,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "the business's products and services" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    delivery: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    state: proposed([{ record: SalesOrder }, { record: ServiceEngagement }], TEMPLATE_DRAFT),
    short: proposed([{ record: Contract }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
    { record: Availability, type: "computed", place: "inside", by: AvailabilityComputation },
    { record: FulfilOrderRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: LoyaltyEntry, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Quote, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Contract, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Product, place: "inside" },
    { record: ServiceOffer, place: "inside" },
    { record: ServiceEngagement, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: Process, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: OnlyAPersonAcceptsAnOrderOrCommitsARelationshipControl, source: E3 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: QuoteAccepted },
    { kind: "event", ref: OrderPlacedDirectly },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_2,"kind":"input"},{"to":E4_4_3,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E4_1_4,"kind":"input"},{"to":E4_3_1,"kind":"input"},{"to":E5_4_2,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E3_3_5,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
