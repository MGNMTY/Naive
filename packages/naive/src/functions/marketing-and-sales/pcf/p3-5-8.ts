// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2_5, E3_3_5, E3_5, E3_5_2, E3_5_4 } from "./handles.ts";
import { E13_1_4, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_2_3, E9_2_4, E9_3_2, E9_3_4, E9_10_2, E9_11_7 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { OrderTemplate } from "../../metamodel/head-nouns.ts";
import { CustomerJourney } from "../../../records/types/customer-journey.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { ReturnAuthorisation } from "../../../records/types/return-authorisation.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SitePresence } from "../../../records/types/site-presence.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PublishGateControl = owed("publish-gate", "control", "a rule the function views name, with no module yet", "publish gate");
const MarketingContent = owed("marketing-content", "record-type", "the function views name it; its schema is not built");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const OnlinePurchaseCompleted = owed("online-purchase-completed", "trigger", "an event with no module yet", "a buyer completes an online purchase");
const SitePathChanged = owed("site-path-changed", "trigger", "an event with no module yet", "the site's path changes");

// APQC PCF 8.0, element 21429, name: "Perform digital sales"
// APQC PCF 8.0, element 21429, definition: "Execution of sales in an online environment."
// Ours, printed from the slots below, name: "Take each order for products or services bought online"
// Ours, printed from the slots below, definition: "Take each order for products or services bought online, so that what was ordered of products or services bought online arrives, complete and on time, and is paid for once. Who orders, and from whom, is stated by the sales order record. What is ordered, and how much, is stated by the sales order record. What it costs is stated by the price list record and the sales order record. Where and by when it arrives is stated by the sales order record. Its progress is stated by the sales order record. What happens when it is late, wrong or sent back is stated by the return authorisation record and the support case record. It starts when a buyer completes an online purchase or the site's path changes. It reads the customer journey, marketing sitemap, marketing message, marketing content, price list, product, support case and site presence records. It is held to the publication policy and publish gate records. The marketing and sales agent performs it. It writes the sales order record."
export const e3_5_8: Element = {
  id: "3.5.8", level: 3, parent: E3_5,
  pcf_id: 21429,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("take", TEMPLATE_DRAFT) },
  object: proposed(objectOf(OrderTemplate, { of: SalesOrder, words: "products or services bought online" }, {
    parties: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    items: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    price: proposed([{ record: PriceList }, { record: SalesOrder }], TEMPLATE_DRAFT),
    delivery: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    state: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    short: proposed([{ record: ReturnAuthorisation }, { record: SupportCase }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SalesOrder, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: MarketingSitemap, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: MarketingContent, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: SitePresence, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: PublishGateControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: OnlinePurchaseCompleted },
    { kind: "event", ref: SitePathChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E3_5_4,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E9_10_2,"kind":"input"},{"to":E9_11_7,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E3_5_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
