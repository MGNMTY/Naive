// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2_5, E3_5 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_3_1 } from "../../external-relationships/pcf/handles.ts";
import { E9_1_5, E9_3_2, E9_3_4, E9_7_2 } from "../../finance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CustomerAccount, Relationship } from "../../metamodel/owed-records.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { OutletPurchaseMade } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 21427, name: "Perform sales at physical outlets"
// APQC PCF 8.0, element 21427, definition: "Execution of sales at physical / brick and mortar locations."
export const e3_5_6: Element = {
  id: "3.5.6", level: 3, parent: E3_5,
  pcf_id: 21427,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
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
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_2,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E9_1_5,"kind":"input"},{"to":E9_7_2,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E12_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
