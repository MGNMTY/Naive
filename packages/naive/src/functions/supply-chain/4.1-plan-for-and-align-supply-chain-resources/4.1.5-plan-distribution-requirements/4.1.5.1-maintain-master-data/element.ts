import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5 } from "../../../handles.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10252, name: "Maintain master data"
// APQC PCF 8.0, element 10252, definition: "Maintaining and preserving the master data plan for distribution requirements. Create a systematic collection of facts and figures regarding the distribution of the inventories. Maintain policies, processes, and tools covering the distribution function."
// Ours, printed from the slots below, name: "Maintain the information about each item the business holds and each place that holds it"
// Ours, printed from the slots below, definition: "Maintain the information about each item the business holds and each place that holds it, so that anyone who may see it can rely on what is on record about each item the business holds and each place that holds it. What it says is stated by the inventory item record. Where it comes from is stated by the product record and the lease record. What it is used for is stated by the procurement plan record and the shipment record. That it is right is shown by the stock count record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the inventory item and lease records. It is held to the function switch record. The supply chain agent performs it. It writes the inventory item record."
export const e4_1_5_1: Element = {
  id: "4.1.5.1", level: 4, parent: E4_1_5,
  pcf_id: 10252,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: InventoryItem, words: "each item the business holds and each place that holds it" }, {
    holds: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    source: proposed([{ record: Product }, { record: Lease }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: ProcurementPlan }, { record: Shipment }], TEMPLATE_DRAFT),
    correct: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InventoryItem, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
