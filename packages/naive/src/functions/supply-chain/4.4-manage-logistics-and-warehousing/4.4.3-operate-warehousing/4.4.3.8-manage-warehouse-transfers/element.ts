import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_3, E4_4_3_1 } from "../../../handles.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 20957, name: "Manage warehouse transfers"
// APQC PCF 8.0, element 20957, definition: "Shipping items from one warehouse to another in a multi-warehouse environment. A warehouse transfer is typically handled electronically in a system designed to replicate the physical processes involved with transferring items from one warehouse to another."
// Ours, printed from the slots below, name: "Run the process for moving stock from one warehouse to another"
// Ours, printed from the slots below, definition: "Run the process for moving stock from one warehouse to another, so that moving stock from one warehouse to another comes out the same way each time, whoever does the work. What starts it is stated by stock position, which activity 4.4.3.1 computes. What it takes in is stated by the inventory item record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the policy record. What comes out is stated by the shipment record. Whether it goes right is seen from the stock count record. Who answers for it is stated by the process record. It starts when the stock position record is written. It reads the stock position and procurement plan records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_3_8: Element = {
  id: "4.4.3.8", level: 4, parent: E4_4_3,
  pcf_id: 20957,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "moving stock from one warehouse to another" }, {
    start: proposed({ computed: StockPositionComputation, from: E4_4_3_1 }, TEMPLATE_DRAFT),
    uses: proposed({ record: InventoryItem }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: Policy }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StockPosition, place: "inside" },
    { record: ProcurementPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: proposed(["one warehouse to another in a multi - warehouse environment"], DEFINITION_CUE, 0.72),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
