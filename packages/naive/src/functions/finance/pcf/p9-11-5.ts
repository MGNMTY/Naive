// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_2_4, E9_3_4, E9_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { GoodsBookedToCrossBorder } from "../../metamodel/owed-triggers.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 14093, name: "Calculate duty"
// APQC PCF 8.0, element 14093, definition: "Computing the excise duty to be paid during international trade."
export const e9_11_5: Element = {
  id: "9.11.5", level: 3, parent: E9_11,
  pcf_id: 14093,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("calculate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CustomsDeclaration, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: GoodsBookedToCrossBorder }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E9_3_4,"kind":"input"},{"to":E9_2_4,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
