import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DeliveredQuality, DeliveredQualityComputation, Founder, SupplierContract, SupplierPerformance, SupplierPerformanceComputation, SupplierStatusDecision } from "../../../../shared/owed.ts";
import { E4_2_5, E4_2_5_2, E4_2_5_4 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";

// APQC PCF 8.0, element 10300, name: "Prepare/Analyze procurement and supplier performance"
// APQC PCF 8.0, element 10300, definition: "Assisting the production and inventory processes through the information and reports created. Use the information and metrics of the procurement and vendor performance to enhance or improve the production process."
// Ours, printed from the slots below, name: "Analyze the performance of each supplier"
// Ours, printed from the slots below, definition: "Analyze the performance of each supplier, so that where each supplier falls short is seen while there is still time to act. What was expected is stated by the purchase order record and the supplier contract record. What happened is stated by the shipment record, delivered quality, which activity 4.2.5.4 computes and the support case record. How far apart the two are is supplier performance, which activity 4.2.5.2 computes. Why they differ is stated by nothing, because no record says why a supplier fell short. What is done about it is stated by the supplier status decision. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the purchase order, shipment, delivered quality and support case records. It is held to the decision rights record. The founder performs it. It writes the supplier record. It records the supplier status decision. It computes supplier performance."
export const e4_2_5_2: Element = {
  id: "4.2.5.2", level: 4, parent: E4_2_5,
  pcf_id: 10300,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("analyze", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Supplier, words: "each supplier" }, {
    expected: proposed([{ record: PurchaseOrder }, { record: SupplierContract }], TEMPLATE_DRAFT),
    happened: proposed([{ record: Shipment }, { computed: DeliveredQualityComputation, from: E4_2_5_4 }, { record: SupportCase }], TEMPLATE_DRAFT),
    gap: proposed({ computed: SupplierPerformanceComputation, from: E4_2_5_2 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a supplier fell short" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: SupplierStatusDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Supplier, type: "stored", place: "inside" },
    { record: SupplierPerformance, type: "computed", place: "inside", by: SupplierPerformanceComputation },
    { record: SupplierStatusDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
    { record: DeliveredQuality, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E4_2_5 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to enhance or improve the production process", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
