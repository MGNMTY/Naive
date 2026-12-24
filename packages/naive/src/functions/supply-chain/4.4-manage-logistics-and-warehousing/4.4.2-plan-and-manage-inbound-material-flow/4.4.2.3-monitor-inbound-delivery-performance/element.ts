import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { InboundPerformance, InboundPerformanceComputation, SupplierContract, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_2, E4_4_2_3 } from "../../../handles.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10351, name: "Monitor inbound delivery performance"
// APQC PCF 8.0, element 10351, definition: "Overseeing the performance of an inbound delivery system. Check the present delivery system's efficiency, cost effectiveness, and adherence to a delivery schedule."
// Ours, printed from the slots below, name: "Watch the performance of each supplier or carrier that brings material in"
// Ours, printed from the slots below, definition: "Watch the performance of each supplier or carrier that brings material in, so that where each supplier or carrier that brings material in falls short is seen while there is still time to act. What was expected is stated by the purchase order record and the supplier contract record. What happened is stated by the shipment record. How far apart the two are is inbound performance, which activity 4.4.2.3 computes. Why they differ is stated by nothing, because no record says why a delivery came late or short. What is done about it is stated by the supplier record. It starts when the shipment record is written. It reads the shipment, purchase order and supplier contract records. It is held to the function switch record. The supply chain agent performs it. It computes inbound performance."
export const e4_4_2_3: Element = {
  id: "4.4.2.3", level: 4, parent: E4_4_2,
  pcf_id: 10351,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each supplier or carrier that brings material in" }, {
    expected: proposed([{ record: PurchaseOrder }, { record: SupplierContract }], TEMPLATE_DRAFT),
    happened: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    gap: proposed({ computed: InboundPerformanceComputation, from: E4_4_2_3 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a delivery came late or short" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Supplier }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InboundPerformance, type: "computed", place: "inside", by: InboundPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Shipment, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: SupplierContract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
