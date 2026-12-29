import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CloseReturnRequest, SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_2_5, E4_4_2_5_4 } from "../../../../handles.ts";
import { InventoryItem } from "../../../../../../records/types/inventory-item.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../../../../records/types/procurement-plan.record.ts";
import { QualityStandard } from "../../../../../../records/types/quality-standard.record.ts";
import { ReturnAuthorisation } from "../../../../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 21605, name: "Return to finished goods inventory"
// APQC PCF 8.0, element 21605, definition: "Moving a returned product back to inventory or stock. Whether a product is sufficient as returned, repaired, or refurbished, moving that product back to inventory for resale or returning to customer is the final step in Manage disposition of returned products."
// Ours, printed from the slots below, name: "Run the process for putting goods that came back into stock again"
// Ours, printed from the slots below, definition: "Run the process for putting goods that came back into stock again, so that putting goods that came back into stock again comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the quality standard record. What comes out is stated by the shipment record and a request to close return that task 4.4.2.5.4 raises. Whether it goes right is seen from the stock count record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record. It raises a request to close return."
export const e4_4_2_5_4: Element = {
  id: "4.4.2.5.4", level: 5, parent: E4_4_2_5,
  pcf_id: 21605,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.54), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: InventoryItem, words: "putting goods that came back into stock again" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: QualityStandard }], TEMPLATE_DRAFT),
    result: proposed([{ record: Shipment }, { request: CloseReturnRequest, raised_by: E4_4_2_5_4 }], TEMPLATE_DRAFT),
    watched: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Shipment, type: "stored", place: "inside" },
    { record: CloseReturnRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
