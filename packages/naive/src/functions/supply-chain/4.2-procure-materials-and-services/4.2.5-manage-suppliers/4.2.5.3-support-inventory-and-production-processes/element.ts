import { heldLikeItsParent, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FreeStockAtReorderPoint, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_2_5, E4_4_3_1 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Requisition } from "../../../../../records/types/requisition.record.ts";

// APQC PCF 8.0, element 10301, name: "Support inventory and production processes"
// APQC PCF 8.0, element 10301, definition: "Support inventory and production processes by analyzing impact of procurement decisions and collaborating to constantly improve. (For example, perhaps minimum order requirements could be negotiated to be lower, to reduce excessive inventory and make production more flexible.)"
// Ours, printed from the slots below, name: "Raise each request for more stock of an item that is running low"
// Ours, printed from the slots below, definition: "Raise each request for more stock of an item that is running low, so that whoever asks for more stock of an item that is running low gets a fair answer in time. Who asks is stated by the requisition record. What is asked is stated by the requisition record. What entitles them to it is stated by the inventory item record and stock position, which activity 4.4.3.1 computes. Who may answer it is stated by the decision rights record. By when it is answered is stated by the requisition record. The answer, and why, is stated by the requisition record. It starts when free stock reaches a reorder point. It reads the stock position and inventory item records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the requisition record."
export const e4_2_5_3: Element = {
  id: "4.2.5.3", level: 4, parent: E4_2_5,
  pcf_id: 10301,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: InventoryItem, words: "more stock of an item that is running low" }, {
    asker: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    asked: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    entitled: proposed([{ record: InventoryItem }, { computed: StockPositionComputation, from: E4_4_3_1 }], TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ record: Requisition }, TEMPLATE_DRAFT),
    answer: proposed({ record: Requisition }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Requisition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "event", ref: FreeStockAtReorderPoint }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
