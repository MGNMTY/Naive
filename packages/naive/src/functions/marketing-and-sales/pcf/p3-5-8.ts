// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2_5, E3_3_5, E3_5, E3_5_2, E3_5_4 } from "./handles.ts";
import { E13_1_4, E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_2_3, E9_2_4, E9_3_2, E9_3_4, E9_10_2, E9_11_7 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PublishGateControl } from "../../metamodel/owed-controls.ts";
import { MarketingContent } from "../../metamodel/owed-records.ts";
import { MarketingAndSalesAgent } from "../../metamodel/owed-roles.ts";
import { OnlinePurchaseCompleted, SitePathChanged } from "../../metamodel/owed-triggers.ts";
import { CustomerJourney } from "../../../records/types/customer-journey.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingSitemap } from "../../../records/types/marketing-sitemap.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { SitePresence } from "../../../records/types/site-presence.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 21429, name: "Perform digital sales"
// APQC PCF 8.0, element 21429, definition: "Execution of sales in an online environment."
export const e3_5_8: Element = {
  id: "3.5.8", level: 3, parent: E3_5,
  pcf_id: 21429,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_1_5,"kind":"input"},{"to":E9_2_3,"kind":"input"},{"to":E9_2_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E3_5_4,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E12_3_1,"kind":"input"},{"to":E3_3_5,"kind":"input"},{"to":E9_10_2,"kind":"input"},{"to":E9_11_7,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E3_5_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
