import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { SupplyChainAgent, SupplyMatchComputation } from "../../../../shared/owed.ts";
import { E4_2_1_4, E4_2_5 } from "../../../handles.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10299, name: "Monitor/Manage supplier information"
// APQC PCF 8.0, element 10299, definition: "Examining procurement and vendor performance. Report delivery timing and the quality of the materials procured through different vendors."
// Ours, printed from the slots below, name: "Keep up the information about each supplier's certificates, delivery times and smallest order"
// Ours, printed from the slots below, definition: "Keep up the information about each supplier's certificates, delivery times and smallest order, so that anyone who may see it can rely on what is on record about each supplier's certificates, delivery times and smallest order. What it says is stated by the supplier record. Where it comes from is stated by the supplier record, the purchase order record and the shipment record. What it is used for is stated by the purchase order record and supply match, which activity 4.2.1.4 computes. That it is right is shown by the shipment record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a supplier's review date arrives, a delivery is late, a delivery is rejected or free stock reaches a reorder point. It reads the supplier, purchase order and shipment records. It is held to the function switch and decision rights records. The supply chain agent performs it. It writes the supplier record."
export const e4_2_5_1: Element = {
  id: "4.2.5.1", level: 4, parent: E4_2_5,
  pcf_id: 10299,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Supplier, words: "each supplier's certificates, delivery times and smallest order" }, {
    holds: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: PurchaseOrder }, { record: Shipment }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PurchaseOrder }, { computed: SupplyMatchComputation, from: E4_2_1_4 }], TEMPLATE_DRAFT),
    correct: proposed({ record: Shipment }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Supplier, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
