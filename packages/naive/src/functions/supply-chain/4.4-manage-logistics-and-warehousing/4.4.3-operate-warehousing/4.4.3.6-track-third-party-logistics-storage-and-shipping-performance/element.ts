import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplierContract, SupplyChainAgent, ThirdPartyPerformance, ThirdPartyPerformanceComputation } from "../../../../shared/owed.ts";
import { E4_4_3, E4_4_3_6 } from "../../../handles.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10358, name: "Track third-party logistics storage and shipping performance"
// APQC PCF 8.0, element 10358, definition: "Keeping a track on the storage and shipping performance of third-party agencies. Monitor logistics storage and shipping performance for third-party agencies. Use measures such as a logistics scoreboard, activity-based costing, economic value analysis, and balanced scorecards."
// Ours, printed from the slots below, name: "Watch the performance of each outside firm that stores or ships goods"
// Ours, printed from the slots below, definition: "Watch the performance of each outside firm that stores or ships goods, so that where each outside firm that stores or ships goods falls short is seen while there is still time to act. What was expected is stated by the supplier contract record. What happened is stated by the shipment record and the stock count record. How far apart the two are is third party performance, which activity 4.4.3.6 computes. Why they differ is stated by nothing, because no record says why an outside firm lost, damaged or delayed goods. What is done about it is stated by the supplier record. It starts when the shipment record is written. It reads the supplier, shipment and stock count records. It is held to the function switch record. The supply chain agent performs it. It writes the stock count record. It computes third party performance."
export const e4_4_3_6: Element = {
  id: "4.4.3.6", level: 4, parent: E4_4_3,
  pcf_id: 10358,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.63), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each outside firm that stores or ships goods" }, {
    expected: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ThirdPartyPerformanceComputation, from: E4_4_3_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why an outside firm lost, damaged or delayed goods" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StockCount, type: "stored", place: "inside" },
    { record: ThirdPartyPerformance, type: "computed", place: "inside", by: ThirdPartyPerformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: StockCount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
