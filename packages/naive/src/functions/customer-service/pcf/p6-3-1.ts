// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6_3 } from "./handles.ts";
import { E13_2_1, E13_6_5, E13_8_5 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E2_1_2, E2_1_3, E2_1_4 } from "../../products/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ConsentControl } from "../../metamodel/owed-controls.ts";
import { ProductRegistration, Relationship } from "../../metamodel/owed-records.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { CustomerRegisteredUnit, RegistrableUnitSold } from "../../metamodel/owed-triggers.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 20605, name: "Register products"
// APQC PCF 8.0, element 20605, definition: "Filing product registrations."
export const e6_3_1: Element = {
  id: "6.3.1", level: 3, parent: E6_3,
  pcf_id: 20605,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("register", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ProductRegistration, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: SalesOrder, place: "inside" },
    { record: Relationship, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: ConsentControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: RegistrableUnitSold },
    { kind: "event", ref: CustomerRegisteredUnit },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E2_1_2,"kind":"input"},{"to":E2_1_4,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E11_2_2,"kind":"input"},{"to":E12_4_4,"kind":"input"},{"to":E13_8_5,"kind":"input"},{"to":E2_1_3,"kind":"input"},{"to":E13_6_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
