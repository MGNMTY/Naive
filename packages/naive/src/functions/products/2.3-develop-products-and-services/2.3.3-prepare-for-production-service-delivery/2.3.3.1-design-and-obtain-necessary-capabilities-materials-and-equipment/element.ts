import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_3, E2_3_3_1 } from "../../../handles.ts";
import { PrepareDeliveryRequest, ProductsAgent } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { PurchaseOrder } from "../../../../../records/types/purchase-order.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { VersionScope } from "../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 10099, name: "Design and obtain necessary capabilities/materials and equipment"
// APQC PCF 8.0, element 10099, definition: "Developing and/or sourcing the essential machinery needed for creating purpose-built processes, as well as the raw materials, to produce the new products/services. Either design the equipment and materials needed internally, or source from external vendors. Obtain the feedstock or raw materials needed to prepare the finished products, as well as the machinery - hardware and software - needed to arrange production lines, factory operations, assemblies, and manufacturing processes. Revisit the technologies that underpin the new or revised products/services in order to source the right equipment and materials."
// Ours, printed from the slots below, name: "Obtain the resources for starting to make and deliver a new product"
// Ours, printed from the slots below, definition: "Obtain the resources for starting to make and deliver a new product, so that the work of starting to make and deliver a new product is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by a request to prepare delivery that activity 2.3.3.1 raises. What is there is stated by the fixed asset record, the connection record and the purchase order record. When it is needed is stated by the version scope record. Where it comes from is stated by the supplier record. What it costs is stated by the budget record and the purchase order record. What happens when there is not enough is stated by nothing, because no record says what happens to a launch when materials or equipment are missing. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the product capability, version scope, supplier, purchase order, fixed asset, connection and budget records. It is held to the decision rights and venture phase records. The products agent performs it. It raises a request to prepare delivery."
export const e2_3_3_1: Element = {
  id: "2.3.3.1", level: 4, parent: E2_3_3,
  pcf_id: 10099,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("obtain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: VersionScope, words: "starting to make and deliver a new product" }, {
    what: proposed({ request: PrepareDeliveryRequest, raised_by: E2_3_3_1 }, TEMPLATE_DRAFT),
    have: proposed([{ record: FixedAsset }, { record: Connection }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    when: proposed({ record: VersionScope }, TEMPLATE_DRAFT),
    from: proposed({ record: Supplier }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: PurchaseOrder }], TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens to a launch when materials or equipment are missing" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PrepareDeliveryRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: VersionScope, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to arrange production lines", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
