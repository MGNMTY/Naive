import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CarrierPerformance, CarrierPerformanceComputation, SupplierContract, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_4, E4_4_4_2 } from "../../../handles.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10361, name: "Track carrier delivery performance"
// APQC PCF 8.0, element 10361, definition: "Monitoring delivery performance when carrying products from the warehouse/distribution centers to the retailers or end consumers. Create a performance metrics based on the key performance indicators."
// Ours, printed from the slots below, name: "Watch the performance of each carrier that takes goods to customers"
// Ours, printed from the slots below, definition: "Watch the performance of each carrier that takes goods to customers, so that where each carrier that takes goods to customers falls short is seen while there is still time to act. What was expected is stated by the shipment record and the supplier contract record. What happened is stated by the shipment record. How far apart the two are is carrier performance, which activity 4.4.4.2 computes. Why they differ is stated by nothing, because no record says why a carrier was late or lost goods. What is done about it is stated by the supplier record. It starts when the shipment record is written. It reads the shipment and supplier records. It is held to the function switch record. The supply chain agent performs it. It computes carrier performance."
export const e4_4_4_2: Element = {
  id: "4.4.4.2", level: 4, parent: E4_4_4,
  pcf_id: 10361,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each carrier that takes goods to customers" }, {
    expected: proposed([{ record: Shipment }, { record: SupplierContract }], TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: CarrierPerformanceComputation, from: E4_4_4_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a carrier was late or lost goods" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CarrierPerformance, type: "computed", place: "inside", by: CarrierPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
