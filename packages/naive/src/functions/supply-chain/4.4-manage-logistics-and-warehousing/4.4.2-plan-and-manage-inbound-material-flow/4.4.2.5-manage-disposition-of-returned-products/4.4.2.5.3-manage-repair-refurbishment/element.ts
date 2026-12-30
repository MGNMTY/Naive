import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { SupplyChainAgent } from "../../../../../shared/owed.ts";
import { E4_4_2_5 } from "../../../../handles.ts";
import { Inspection } from "../../../../../../records/types/inspection.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { QualityStandard } from "../../../../../../records/types/quality-standard.record.ts";
import { ReturnAuthorisation } from "../../../../../../records/types/return-authorisation.record.ts";
import { Shipment } from "../../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 21604, name: "Manage repair/refurbishment"
// APQC PCF 8.0, element 21604, definition: "Administering the reinstatement of the returned product in order to return them back to customers. Repair or remanufacture the defective or ineffective products returned by the customer. Process the delivery of the repaired or remanufactured products back to the customer."
// Ours, printed from the slots below, name: "Run the process for repairing goods that came back"
// Ours, printed from the slots below, definition: "Run the process for repairing goods that came back, so that repairing goods that came back comes out the same way each time, whoever does the work. What starts it is stated by the shipment record. What it takes in is stated by the shipment record and the return authorisation record. The steps are stated by the process record. The rules it is held to are stated by the quality standard record. What comes out is stated by the shipment record. Whether it goes right is seen from the inspection record. Who answers for it is stated by the process record. It starts when a purchase order is confirmed or a return is authorised. It reads the shipment and return authorisation records. It is held to the function switch record. The supply chain agent performs it. It writes the shipment record."
export const e4_4_2_5_3: Element = {
  id: "4.4.2.5.3", level: 5, parent: E4_4_2_5,
  pcf_id: 21604,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.63), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: Shipment, words: "repairing goods that came back" }, {
    start: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    uses: proposed([{ record: Shipment }, { record: ReturnAuthorisation }], TEMPLATE_DRAFT),
    steps: proposed({ record: Process }, TEMPLATE_DRAFT),
    rules: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    result: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    watched: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Shipment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: ReturnAuthorisation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("return them back to customers", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
