// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E4_1_5_8, E4_2_5_2, E4_3_2_6 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { readersOfWhatItWrites } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { InventoryItem } from "../../../records/types/inventory-item.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const DispatchAttainmentComputation = owed("dispatch-attainment", "computation", "a computation with no module yet");
const ProductionPerformanceComputation = owed("production-performance", "computation", "a computation with no module yet");
const SupplierPerformanceComputation = owed("supplier-performance", "computation", "a computation with no module yet");
const QualityStandard = owed("quality-standard", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20022, name: "Manage Supply Chain for Physical Products"
// APQC PCF 8.0, element 20022, definition: "Performing supply chain activities include planning supply chain, procuring materials and services, and managing logistics."
// Ours, printed from the slots below, name: "Manage the process for buying, making and delivering physical products"
// Ours, printed from the slots below, definition: "Manage the process for buying, making and delivering physical products, so that buying, making and delivering physical products comes out the same way each time, whoever does the work. What starts it is stated by the forecast record and the sales order record. What it takes in is stated by the inventory item record and the supplier record. The steps are stated by the process record. The rules it is held to are stated by the policy record and the quality standard record. What comes out is stated by the shipment record. Whether it goes right is seen from supplier performance, which activity 4.2.5.2 computes, production performance, which activity 4.3.2.6 computes and dispatch attainment, which activity 4.1.5.8 computes. Who answers for it is stated by the process record."
export const e4: Element = {
  id: "4.0", level: 1, parent: BUSINESS,
  pcf_id: 20022,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "buying, making and delivering physical products" }, {
    start: proposed([{ record: Forecast }, { record: SalesOrder }], TEMPLATE_DRAFT),
    uses: proposed([{ record: InventoryItem }, { record: Supplier }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Policy }, { record: QualityStandard }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed([{ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, { computed: ProductionPerformanceComputation, from: E4_3_2_6 }, { computed: DispatchAttainmentComputation, from: E4_1_5_8 }], TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  controls: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  mechanism: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  purpose: hole("a person says what the business gets from this function (B2)"),
  arrows: derived(readersOfWhatItWrites),
};
