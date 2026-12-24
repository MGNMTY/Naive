import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../handles.ts";
import { AccessAndRetentionDecision, DataAccessDecision, ProductsAgent } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 11741, name: "Manage materials master lists"
// APQC PCF 8.0, element 11741, definition: "Controlling the details of materials' storage and utilization, supplier details linked to materials, in a defined sequential manner and ensuring regular updates with permissible accessibility."
// Ours, printed from the slots below, name: "Keep the information about the materials the business uses, and who supplies them"
// Ours, printed from the slots below, definition: "Keep the information about the materials the business uses, and who supplies them, so that anyone who may see it can rely on what is on record about the materials the business uses, and who supplies them. What it says is stated by the bill of materials record and the supplier record. Where it comes from is stated by the supplier record and the purchase order record. What it is used for is stated by the purchase order record. That it is right is shown by the purchase order record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the bill of materials, product, supplier and purchase order records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the bill of materials record."
export const e2_1_4_1: Element = {
  id: "2.1.4.1", level: 4, parent: E2_1_4,
  pcf_id: 11741,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BillOfMaterials, words: "the materials the business uses, and who supplies them" }, {
    holds: proposed([{ record: BillOfMaterials }, { record: Supplier }], TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    used_for: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    correct: proposed({ record: PurchaseOrder }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BillOfMaterials, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: Product, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
