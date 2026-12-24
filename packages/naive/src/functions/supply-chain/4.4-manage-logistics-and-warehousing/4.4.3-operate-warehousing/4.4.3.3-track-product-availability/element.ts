import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InventoryAccuracyComputation, ProductAvailability, ProductAvailabilityComputation, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_3, E4_4_3_1, E4_4_3_3, E4_4_3_5 } from "../../../handles.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

// APQC PCF 8.0, element 10355, name: "Track product availability"
// APQC PCF 8.0, element 10355, definition: "Keeping track of the availability of different materials/products at the warehouse and distribution centers."
// Ours, printed from the slots below, name: "Track the information about what is free to sell now"
// Ours, printed from the slots below, definition: "Track the information about what is free to sell now, so that anyone who may see it can rely on what is on record about what is free to sell now. What it says is stated by product availability, which activity 4.4.3.3 computes. Where it comes from is stated by stock position, which activity 4.4.3.1 computes and the inventory item record. What it is used for is stated by the sales order record. That it is right is shown by inventory accuracy, which activity 4.4.3.5 computes. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because it is worked out each time it is read and never kept. It starts when the stock position record is written. It reads the stock position and inventory item records. It is held to the function switch record. The supply chain agent performs it. It computes product availability."
export const e4_4_3_3: Element = {
  id: "4.4.3.3", level: 4, parent: E4_4_3,
  pcf_id: 10355,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.64), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "what is free to sell now" }, {
    holds: proposed({ computed: ProductAvailabilityComputation, from: E4_4_3_3 }, TEMPLATE_DRAFT),
    source: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: InventoryItem }], TEMPLATE_DRAFT),
    used_for: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    correct: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "it is worked out each time it is read and never kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductAvailability, type: "computed", place: "inside", by: ProductAvailabilityComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
