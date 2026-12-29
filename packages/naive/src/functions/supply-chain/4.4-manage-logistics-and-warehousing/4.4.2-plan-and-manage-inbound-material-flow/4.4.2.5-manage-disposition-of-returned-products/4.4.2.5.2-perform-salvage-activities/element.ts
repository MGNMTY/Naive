import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_2_5 } from "../../../../handles.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { ProcurementPlan } from "../../../../../../records/types/procurement-plan.record.ts";
import { QualityStandard } from "../../../../../../records/types/quality-standard.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10366, name: "Perform salvage activities"
// APQC PCF 8.0, element 10366, definition: "Executing activities for reinstating the returned products. Present the customer with additional incentives of compensation in case of any defective products delivery or any discrepancy in the product specifications in order to save the order from being permanently returned."
// Ours, printed from the slots below, name: "Run the process for saving usable parts from goods that came back"
// Ours, printed from the slots below, definition: "Run the process for saving usable parts from goods that came back, so that saving usable parts from goods that came back comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record. The steps are stated by the process record. The rules it is held to are stated by the procurement plan record and the quality standard record. What comes out is stated by the shipment record. Whether it goes right is seen from the stock count record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment record. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_5_2: Element = {
  id: "4.4.2.5.2", level: 5, parent: E4_4_2_5,
  pcf_id: 10366,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.56), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "saving usable parts from goods that came back" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ProcurementPlan }, { record: QualityStandard }], TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: StockCount }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Shipment, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("save the order from being permanently returned", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
