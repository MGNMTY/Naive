import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../handles.ts";
import { DataAccessDecision, ProductsAgent } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../../../records/types/production-order.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";

// APQC PCF 8.0, element 11742, name: "Manage bills of material"
// APQC PCF 8.0, element 11742, definition: "Managing the purchase details/bills through regular and error free updates to applications. Create manual entries wherever necessary and ensure timely review of the laid processes and systems."
// Ours, printed from the slots below, name: "Keep the information about what goes into one unit of a product, and how much of it"
// Ours, printed from the slots below, definition: "Keep the information about what goes into one unit of a product, and how much of it, so that anyone who may see it can rely on what is on record about what goes into one unit of a product, and how much of it. What it says is stated by the bill of materials record. Where it comes from is stated by the product capability record and the configuration item record. What it is used for is stated by the purchase order record and the production order record. That it is right is shown by the bill of materials record. Who may see and change it is stated by the data access decision. How long it is kept is stated by nothing, because an old bill is replaced and never deleted, and no record sets an end. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the bill of materials, product, product capability, purchase order and configuration item records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the bill of materials record."
export const e2_1_4_2: Element = {
  id: "2.1.4.2", level: 4, parent: E2_1_4,
  pcf_id: 11742,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BillOfMaterials, words: "what goes into one unit of a product, and how much of it" }, {
    holds: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    source: proposed([{ record: ProductCapability }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PurchaseOrder }, { record: ProductionOrder }], TEMPLATE_DRAFT),
    correct: proposed({ record: BillOfMaterials }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "an old bill is replaced and never deleted, and no record sets an end" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BillOfMaterials, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: BillOfMaterials, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
