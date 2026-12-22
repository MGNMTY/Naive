// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E9_11 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CustomerAccount } from "../../metamodel/owed-records.ts";
import { Founder } from "../../metamodel/owed-roles.ts";
import { CustomsDeclarationReady } from "../../metamodel/owed-triggers.ts";
import { CustomsDeclaration } from "../../../records/types/customs-declaration.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { TradeScreening } from "../../../records/types/trade-screening.record.ts";

// APQC PCF 8.0, element 14094, name: "Communicate with customs"
// APQC PCF 8.0, element 14094, definition: "Communicating with the customs department to ensure fluid compliance. Share pertinent information mandated by law with the government agency that controls and collects the duties levied for the international exchange of products/services."
export const e9_11_6: Element = {
  id: "9.11.6", level: 3, parent: E9_11,
  pcf_id: 14094,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: CustomsDeclaration, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: CustomsDeclaration, place: "inside" },
    { record: TradeScreening, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: CustomsDeclarationReady }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure fluid compliance", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
