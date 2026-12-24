import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_8_6 } from "../../../capabilities/handles.ts";
import { E3_2_3, E3_3_9 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { InformationTemplate } from "../../../metamodel/head-nouns.ts";
import { PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E2, E2_1, E2_1_4_9 } from "../../handles.ts";
import { AccessAndRetentionDecision, CapabilityMovedToBuilding, DataAccessDecision, DataAccessRequested, DisclosureLevelsControl, ProcessRequest, ProductsAgent, TermEngineControl, Traceability, TraceabilityComputation } from "../../../shared/owed.ts";
import { E1_4_2 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { PurchaseOrder } from "../../../../records/types/purchase-order.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";

const CapabilityMovedToLive = owed("capability-moved-to-live", "trigger", "an event with no module yet", "a capability moves to live");
const SupplierChanged = owed("supplier-changed", "trigger", "an event with no module yet", "a supplier changes");
const ReleaseChanged = owed("release-changed", "trigger", "an event with no module yet", "a software release changes");

// APQC PCF 8.0, element 11740, name: "Manage product and service master data"
// APQC PCF 8.0, element 11740, definition: "Controlling/authorizing to enable services' and products' data and other critical data of these functions through a well secured storage and accessibility processes backed by siloed applications/IT systems."
// Ours, printed from the slots below, name: "Keep the information about every product, its parts and its papers"
// Ours, printed from the slots below, definition: "Keep the information about every product, its parts and its papers, so that anyone who may see it can rely on what is on record about every product, its parts and its papers. What it says is stated by the product record and the bill of materials record. Where it comes from is stated by the product capability record, the supplier record and the software release record. What it is used for is stated by the purchase order record and the process record. That it is right is shown by traceability, which activity 2.1.4.9 computes. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the product, bill of materials, product capability, supplier, purchase order, fixed asset, software release, configuration item and process records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the product and bill of materials records. It records the data access decision. It raises a process request. It computes traceability."
export const e2_1_4: Element = {
  id: "2.1.4", level: 3, parent: E2_1,
  pcf_id: 11740,
  verb: { generic: proposed("preserve", TEMPLATE_DRAFT), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "every product, its parts and its papers" }, {
    holds: proposed([{ record: Product }, { record: BillOfMaterials }], TEMPLATE_DRAFT),
    source: proposed([{ record: ProductCapability }, { record: Supplier }, { record: SoftwareRelease }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: PurchaseOrder }, { record: Process }], TEMPLATE_DRAFT),
    correct: proposed({ computed: TraceabilityComputation, from: E2_1_4_9 }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Product, type: "stored", place: "inside" },
    { record: BillOfMaterials, type: "stored", place: "inside" },
    { record: Traceability, type: "computed", place: "inside", by: TraceabilityComputation },
    { record: DataAccessDecision, type: "stored", place: "inside" },
    { record: ProcessRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: PurchaseOrder, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Process, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: TermEngineControl, source: BUSINESS },
    { ref: DisclosureLevelsControl, source: E2 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityMovedToBuilding },
    { kind: "event", ref: CapabilityMovedToLive },
    { kind: "event", ref: SupplierChanged },
    { kind: "event", ref: ReleaseChanged },
    { kind: "request", ref: DataAccessRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_6,"kind":"input"},{"to":E1_4_2,"kind":"input"},{"to":E3_3_9,"kind":"input"},{"to":E3_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
