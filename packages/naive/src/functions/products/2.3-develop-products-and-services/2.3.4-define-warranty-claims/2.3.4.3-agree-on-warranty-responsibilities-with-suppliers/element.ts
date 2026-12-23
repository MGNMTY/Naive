import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AgreementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_4, E2_3_4_3 } from "../../../handles.ts";
import { ProductsAgent, SupplierContract, SupplierPerformanceComputation, SupplierWarrantyTermsRequest, WarrantyPolicy } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20090, name: "Agree on warranty responsibilities with suppliers"
// APQC PCF 8.0, element 20090, definition: "Negotiating with manufacturers and dealers the obligations of each party in upholding warranties."
// Ours, printed from the slots below, name: "Reach the agreement on what a supplier pays for when a product fails"
// Ours, printed from the slots below, definition: "Reach the agreement on what a supplier pays for when a product fails, so that each side knows what it promised about what a supplier pays for when a product fails, and can hold the other to it. Who is bound is stated by the supplier record and the supplier contract record. What each side must do is stated by the supplier contract record and a supplier warranty terms request that activity 2.3.4.3 raises. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the supplier contract record. Whether it is kept is seen from supplier performance, which activity 4.2.5.2 computes. What follows when it is not kept is stated by the supplier contract record. It starts when the warranty policy record is written. It reads the warranty policy and supplier records. It is held to the obligation and publication policy records. The products agent performs it. It raises a supplier warranty terms request."
export const e2_3_4_3: Element = {
  id: "2.3.4.3", level: 4, parent: E2_3_4,
  pcf_id: 20090,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("reach", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: SupplierContract, words: "what a supplier pays for when a product fails" }, {
    parties: proposed([{ record: Supplier }, { record: SupplierContract }], TEMPLATE_DRAFT),
    promises: proposed([{ record: SupplierContract }, { request: SupplierWarrantyTermsRequest, raised_by: E2_3_4_3 }], TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
    kept: proposed({ computed: SupplierPerformanceComputation }, TEMPLATE_DRAFT),
    broken: proposed({ record: SupplierContract }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SupplierWarrantyTermsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
