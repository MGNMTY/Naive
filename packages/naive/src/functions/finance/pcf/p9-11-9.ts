// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_11 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { FinanceAgent } from "../../metamodel/owed-roles.ts";
import { DutyOverpaymentFound, GoodsReExported, GoodsReturned } from "../../metamodel/owed-triggers.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";

// APQC PCF 8.0, element 14097, name: "Handle restitution"
// APQC PCF 8.0, element 14097, definition: "Administering and overseeing all restitution activities the organization may be subjected to. Manage compliance with apposite legal frameworks. Make any restitution that may be required by law; comply with authorities over any fines or non-financial measures imposed."
export const e9_11_9: Element = {
  id: "9.11.9", level: 3, parent: E9_11,
  pcf_id: 14097,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("handle", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Payment, type: "stored", place: "inside" },
    { record: CustomsDeclaration, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomsDeclaration, place: "inside" },
    { record: Product, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: GoodsReExported },
    { kind: "event", ref: GoodsReturned },
    { kind: "event", ref: DutyOverpaymentFound },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
