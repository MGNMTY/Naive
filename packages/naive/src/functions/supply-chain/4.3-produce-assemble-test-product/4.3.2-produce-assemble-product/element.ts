import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_4_3 } from "../../../assets/handles.ts";
import { E13_3_2, E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E9_11_3, E9_1_3 } from "../../../finance/handles.ts";
import { E3_5_6, E3_5_7, E3_5_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_3 } from "../../../service-delivery/handles.ts";
import { FloorWorker, FunctionSwitchControl, MaintenanceRequest, ProductionPerformance, ProductionPerformanceComputation } from "../../../shared/owed.ts";
import { E4_1_5, E4_3, E4_3_2_6, E4_3_3, E4_3_4, E4_4_3, E4_4_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../records/types/lot.record.ts";
import { PlantAlarm } from "../../../../records/types/plant-alarm.record.ts";
import { PlantEvent } from "../../../../records/types/plant-event.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { QualityStandard } from "../../../../records/types/quality-standard.record.ts";

const ProductionOrderReleased = owed("production-order-released", "trigger", "an event with no module yet", "a production order is released");

// APQC PCF 8.0, element 10304, name: "Produce/Assemble product"
// APQC PCF 8.0, element 10304, definition: "Manufacturing the product. Convert the raw materials to develop consumer-ready products. Manage the raw materials to implement the detailed production schedule. Reproduce defectives to establish and remediate cause. Ensure production optimization and benchmark performance. Suggested KPIs"
// Ours, printed from the slots below, name: "Run the process for making the product"
// Ours, printed from the slots below, definition: "Run the process for making the product, so that making the product comes out the same way each time, whoever does the work. What starts it is stated by the production order record. What it takes in is stated by the bill of materials record, the inventory item record and the fixed asset record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the lot record and the production order record. Whether it goes right is seen from production performance, which activity 4.3.2.6 computes. Who answers for it is stated by the process record. It starts when a production order is released. It reads the production order, lot, bill of materials, inventory item, quality standard and fixed asset records. It is held to the function switch record. The floor worker performs it. It writes the plant event, plant alarm, production order and lot records. It raises a maintenance request. It computes production performance."
export const e4_3_2: Element = {
  id: "4.3.2", level: 3, parent: E4_3,
  pcf_id: 10304,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.52), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Product, words: "making the product" }, {
    start: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: InventoryItem }, { record: FixedAsset }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed([{ record: Lot }, { record: ProductionOrder }], TEMPLATE_DRAFT),
    watched: proposed({ computed: ProductionPerformanceComputation, from: E4_3_2_6 }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PlantEvent, type: "stored", place: "inside" },
    { record: PlantAlarm, type: "stored", place: "inside" },
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
    { record: ProductionPerformance, type: "computed", place: "inside", by: ProductionPerformanceComputation },
    { record: MaintenanceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: Lot, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: QualityStandard, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: FloorWorker, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ProductionOrderReleased }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to establish and remediate cause", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: proposed([{"to":E3_5_6,"kind":"input"},{"to":E4_3_3,"kind":"input"},{"to":E4_3_4,"kind":"input"},{"to":E4_4_4,"kind":"input"},{"to":E5_4_3,"kind":"input"},{"to":E10_4_3,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E3_5_8,"kind":"input"},{"to":E4_4_3,"kind":"input"},{"to":E9_1_3,"kind":"input"},{"to":E13_8_6,"kind":"input"},{"to":E4_1_5,"kind":"input"},{"to":E9_11_3,"kind":"input"},{"to":E13_3_2,"kind":"input"},{"to":E3_5_7,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
