import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate, ScheduleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LotTraceComputation, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_3_1, E4_3_4_2, E4_4_3_1 } from "../../../handles.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10308, name: "Schedule production orders and create lots"
// APQC PCF 8.0, element 10308, definition: "Creating a schedule to commence production of orders received, and creating lots to consolidate the processing. Plan when the production orders are to be initiated by commencing the operations for processing products/services. Specify which materials to produce, where to produce them, which operations will facilitate this, and on which date production is to start. Define the size of production lots, demarcating the durations of batch production."
// Ours, printed from the slots below, name: "Set the schedule for each batch waiting to be made"
// Ours, printed from the slots below, definition: "Set the schedule for each batch waiting to be made, so that everyone and everything each batch waiting to be made needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the production order record. When each item starts and ends is stated by the production order record. Who and what each item needs is stated by the bill of materials record and stock position, which activity 4.4.3.1 computes. What must come before what is stated by nothing, because no record says which batch must be made before another. What gives way when two collide is stated by nothing, because no record says which batch gives way when material is short. An item is moved only by the permission record. Its other object is the information about the numbered lot each batch will be made as, so that anyone who may see it can rely on what is on record about the numbered lot each batch will be made as. What it says is stated by the lot record. Where it comes from is stated by the production order record. What it is used for is stated by lot trace, which activity 4.3.4.2 computes. That it is right is shown by the stock count record. Who may see and change it is stated by the permission record. How long it is kept is stated by the obligation record. It starts when planned production orders enter the short horizon or equipment availability changes. It reads the production order, bill of materials, inventory item and stock position records. It is held to the function switch record. The supply chain agent performs it. It writes the production order and lot records."
export const e4_3_1_4: Element = {
  id: "4.3.1.4", level: 4, parent: E4_3_1,
  pcf_id: 10308,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: ProductionOrder, words: "each batch waiting to be made" }, {
    items: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    times: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
    uses: proposed([{ record: BillOfMaterials }, { computed: StockPositionComputation, from: E4_4_3_1 }], TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which batch must be made before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which batch gives way when material is short" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: Permission }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(InformationTemplate, { of: Lot, words: "the numbered lot each batch will be made as" }, {
      holds: proposed({ record: Lot }, TEMPLATE_DRAFT),
      source: proposed({ record: ProductionOrder }, TEMPLATE_DRAFT),
      used_for: proposed({ computed: LotTraceComputation, from: E4_3_4_2 }, TEMPLATE_DRAFT),
      correct: proposed({ record: StockCount }, TEMPLATE_DRAFT),
      access: proposed({ record: Permission }, TEMPLATE_DRAFT),
      kept_until: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductionOrder, type: "stored", place: "inside" },
    { record: Lot, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductionOrder, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: InventoryItem, place: "inside" },
    { record: StockPosition, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
