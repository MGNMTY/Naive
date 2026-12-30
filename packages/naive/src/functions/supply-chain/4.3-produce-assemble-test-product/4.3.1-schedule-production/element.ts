import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3 } from "../../../capabilities/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ScheduleTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { FunctionSwitchControl, MaintenanceRequest, PlantModel, PlantModelComputation, StockPosition, SupplyChainAgent } from "../../../shared/owed.ts";
import { E4_3, E4_3_4 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../records/types/lot.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../../records/types/production-order.record.ts";
import { ProductionStrategy } from "../../../../records/types/production-strategy.record.ts";

const ProductionOrderEnteredShortHorizon = owed("production-order-entered-short-horizon", "trigger", "a schedule with no module yet", "planned production orders enter the short horizon");
const EquipmentAvailabilityChanged = owed("equipment-availability-changed", "trigger", "an event with no module yet", "equipment availability changes");

// APQC PCF 8.0, element 10303, name: "Schedule production"
// APQC PCF 8.0, element 10303, definition: "Scheduling the production of final products. Generate a detailed schedule plan. Create and release production orders and lots. Schedule the planned and unplanned maintenance orders."
// Ours, printed from the slots below, name: "Set and release the schedule for all production"
// Ours, printed from the slots below, definition: "Set and release the schedule for all production, so that everyone and everything all production needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and the fixed asset record. What must come before what is stated by the production strategy record. What gives way when two collide is stated by nothing, because no record says which batch gives way when two need the same machine or material. An item is moved only by the permission record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the production order, bill of materials, production strategy, inventory item, stock position and fixed asset records. It is held to the function switch record. The supply chain agent performs it. It writes the production order and lot records. It raises a maintenance request. It computes plant model."
export const e4_3_1: Element = {
  id: "4.3.1", level: 3, parent: E4_3,
  pcf_id: 10303,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set and release", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "all production" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { record: FixedAsset }], TEMPLATE_DRAFT),
    order: proposed({ record: ProductionStrategy }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which batch gives way when two need the same machine or material" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
    { record: PlantModel, type: "computed", place: "inside", by: PlantModelComputation },
    { record: MaintenanceRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: ProductionStrategy, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: FixedAsset, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: FunctionSwitchControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: ProductionOrderEnteredShortHorizon },
    { kind: "event", ref: EquipmentAvailabilityChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E4_3_4,"kind":"input"},{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
