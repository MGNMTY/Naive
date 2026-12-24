import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InventoryAccuracy, InventoryAccuracyComputation, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_3, E4_4_3_1, E4_4_3_5 } from "../../../handles.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10357, name: "Track inventory accuracy"
// APQC PCF 8.0, element 10357, definition: "Monitoring any discrepancies between electronic records that represent the inventory and the physical state of the inventory. Look for discrepancies such as phantom inventory, which includes products that an inventory accounting system considers to be available at the storage location but are not actually available."
// Ours, printed from the slots below, name: "Make the assessment of the match between the stock on record and the stock on the shelf"
// Ours, printed from the slots below, definition: "Make the assessment of the match between the stock on record and the stock on the shelf, so that whether the match between the stock on record and the stock on the shelf is good enough is known from evidence, and something is done about it. What is looked at is stated by stock position, which activity 4.4.3.1 computes. It is held against the stock count record. The evidence is stated by the stock count record. What was found is stated by inventory accuracy, which activity 4.4.3.5 computes. Who judges is stated by the stock count record. What is done about it is stated by the inventory item record. It starts when the stock position record is written. It reads the inventory item, lot, stock position and stock count records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count record. It computes inventory accuracy."
export const e4_4_3_5: Element = {
  id: "4.4.3.5", level: 4, parent: E4_4_3,
  pcf_id: 10357,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: InventoryItem, words: "the match between the stock on record and the stock on the shelf" }, {
    of: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    against: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    evidence: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    found: proposed({ computed: InventoryAccuracyComputation, from: E4_4_3_5 }, TEMPLATE_DRAFT),
    by: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    next: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StockCount, type: "stored", place: "inside" },
    { record: InventoryAccuracy, type: "computed", place: "inside", by: InventoryAccuracyComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: InventoryItem, place: "inside" },
    { record: Lot, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: StockCount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
