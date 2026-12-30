import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { NonconformanceTrendComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_8, E4_3_3_5 } from "../../../handles.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lot } from "../../../../../records/types/lot.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { QualityStandard } from "../../../../../records/types/quality-standard.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10372, name: "Develop standard testing procedures"
// APQC PCF 8.0, element 10372, definition: "Creating standard procedures for testing the quality of products/services. Describe the steps of key processes to help ensure consistent and quality output. Define the routine instructions for performing the quality testing activity."
// Ours, printed from the slots below, name: "Develop the process for testing each product and key material against its quality targets"
// Ours, printed from the slots below, definition: "Develop the process for testing each product and key material against its quality targets, so that testing each product and key material against its quality targets comes out the same way each time, whoever does the work. What starts it is stated by the lot record and the shipment record. What it takes in is stated by the lot record and the inventory item record. The steps are stated by the quality standard record. The rules it is held to are stated by the obligation record and the quality standard record. What comes out is stated by the inspection record. Whether it goes right is seen from nonconformance trend, which activity 4.3.3.5 computes. Who answers for it is stated by nothing, because no record names who answers for testing. It starts when a product is approved, a bill of materials is approved, a non-conformance trend crosses a line or quality support cases cross a line. It reads the quality standard and inventory item records. It is held to the obligation record. The supply chain agent performs it. It writes the quality standard record."
export const e4_1_8_2: Element = {
  id: "4.1.8.2", level: 4, parent: E4_1_8,
  pcf_id: 10372,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: QualityStandard, words: "testing each product and key material against its quality targets" }, {
    start: proposed([{ record: Lot }, { record: Shipment }], TEMPLATE_DRAFT),
    uses: proposed([{ record: Lot }, { record: InventoryItem }], TEMPLATE_DRAFT),
    steps: proposed({ record: QualityStandard }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: QualityStandard }], TEMPLATE_DRAFT),
    result: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    watched: proposed({ computed: NonconformanceTrendComputation, from: E4_3_3_5 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record names who answers for testing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [{ record: QualityStandard, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: QualityStandard, place: "inside" },
    { record: InventoryItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Obligation, source: E4_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
