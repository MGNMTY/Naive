// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_3_2, E9_3_4, E9_11, E9_11_2, E9_11_6 } from "./handles.ts";
import { E13_1_4, E13_1_5, E13_5_3, E13_7_3, E13_8_5, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4, E12_4_7 } from "../../external-relationships/pcf/handles.ts";
import { E8_4_3, E8_4_4 } from "../../it/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TradeDocumentsDocument } from "../../metamodel/owed-documents.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { ShipmentBooked } from "../../metamodel/owed-triggers.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";

// APQC PCF 8.0, element 14095, name: "Document trade"
// APQC PCF 8.0, element 14095, definition: "Documenting and recording the trade processes while making transactions, noting the description, quality, number, transportation medium, indemnity, and inspection."
export const e9_11_7: Element = {
  id: "9.11.7", level: 3, parent: E9_11,
  pcf_id: 14095,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("document", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: TradeDocumentsDocument, type: "compiled", place: "inside" },
    { record: CustomsDeclaration, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomsDeclaration, place: "inside" },
    { record: Invoice, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Product, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ShipmentBooked }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E8_4_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_11_6,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E12_4_7,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E8_4_3,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_11_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
