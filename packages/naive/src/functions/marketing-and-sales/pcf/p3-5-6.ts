// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2_5, E3_5 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_3_2, E9_3_4, E9_7_2 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { OrderTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OutletPurchaseMade = owed("outlet-purchase-made", "trigger", "an event with no module yet", "a buyer buys at an outlet");

// APQC PCF 8.0, element 21427, name: "Perform sales at physical outlets"
// APQC PCF 8.0, element 21427, definition: "Execution of sales at physical / brick and mortar locations."
// Ours, printed from the slots below, name: "Take each order for products bought in person at a shop or stall"
// Ours, printed from the slots below, definition: "Take each order for products bought in person at a shop or stall, so that what was ordered of products bought in person at a shop or stall arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the price list record and the sales order record. Where and by when it arrives is stated by nothing, because the buyer takes the products away at once. Its progress is stated by the sales order record. What happens when it is late, wrong or sent back is stated by the return authorisation record. It starts when a buyer buys at an outlet. It reads the price list, product, customer account and relationship records. It is held to the decision rights record. The founder performs it. It writes the sales order and interaction records."
export const e3_5_6: Element = {
  id: "3.5.6", level: 3, parent: E3_5,
  pcf_id: 21427,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("take", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "products bought in person at a shop or stall" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed([{ record: PriceList }, { record: SalesOrder }], TEMPLATE_DRAFT),
    delivery: proposed({ none: "the buyer takes the products away at once" }, TEMPLATE_DRAFT),
    state: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    short: proposed({ record: ReturnAuthorisation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SalesOrder, type: "stored", place: "inside" },
    { record: Interaction, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: OutletPurchaseMade }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E12_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
