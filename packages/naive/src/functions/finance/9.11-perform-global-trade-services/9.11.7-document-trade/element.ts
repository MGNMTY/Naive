import { E13_1_4, E13_1_5, E13_5_3, E13_7_3, E13_8_5, E13_8_6 } from "../../../capabilities/handles.ts";
import { E12_4_4, E12_4_7 } from "../../../external-relationships/handles.ts";
import { E9_11, E9_11_2, E9_11_6, E9_3_2, E9_3_4 } from "../../handles.ts";
import { E8_4_3, E8_4_4 } from "../../../it/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_2_2 } from "../../../risk-and-compliance/handles.ts";
import { FinanceAgent, ShipmentBooked, TradeDocumentsDocument } from "../../../shared/owed.ts";
import { CustomsDeclaration } from "../../../../records/types/customs-declaration.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 14095, name: "Document trade"
// APQC PCF 8.0, element 14095, definition: "Documenting and recording the trade processes while making transactions, noting the description, quality, number, transportation medium, indemnity, and inspection."
// Ours, printed from the slots below, name: "Put together the information about each shipment that crosses a border"
// Ours, printed from the slots below, definition: "Put together the information about each shipment that crosses a border, so that anyone who may see it can rely on what is on record about each shipment that crosses a border. What it says is stated by the trade documents record. Where it comes from is stated by the invoice record, the purchase order record and the product record. What it is used for is stated by the customs declaration record. That it is right is shown by nothing, because no record shows that the papers were checked against the goods. Who may see and change it is stated by nothing, because no record says who may see or change the papers. How long it is kept is stated by nothing, because no record says how long the papers are kept. It starts when a shipment is booked. It reads the customs declaration, invoice, purchase order and product records. The finance agent performs it. It writes the customs declaration record. It compiles trade documents."
export const e9_11_7: Element = {
  id: "9.11.7", level: 3, parent: E9_11,
  pcf_id: 14095,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("put together", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Shipment, words: "each shipment that crosses a border" }, {
    holds: proposed({ record: TradeDocumentsDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Invoice }, { record: PurchaseOrder }, { record: Product }], TEMPLATE_DRAFT),
    used_for: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    correct: proposed({ none: "no record shows that the papers were checked against the goods" }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may see or change the papers" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long the papers are kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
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
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E8_4_4,"kind":"input"},{"to":E9_3_2,"kind":"input"},{"to":E9_11_6,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E12_4_7,"kind":"input"},{"to":E13_1_4,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E8_4_3,"kind":"input"},{"to":E9_3_4,"kind":"input"},{"to":E9_11_2,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E13_5_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
