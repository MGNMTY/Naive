import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ControlTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Inspection } from "../../../../../records/types/inspection.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11747, name: "Develop and maintain quality/inspection documents"
// APQC PCF 8.0, element 11747, definition: "Determining procedures required to assess the sustainability of defined criterion for product/service delivery to customers. Retain results for further review as a procedural practice."
// Ours, printed from the slots below, name: "Write the controls on the quality of a product before it reaches customers"
// Ours, printed from the slots below, definition: "Write the controls on the quality of a product before it reaches customers, so that a mistake or a fraud in the quality of a product before it reaches customers is stopped, or seen soon after. The risk it holds down is stated by the risk record and the bug record. What it checks or limits is stated by the product record. It is performed by the inspection record. When it runs is stated by the inspection record. That it ran is shown by the inspection record. What follows when it fails is stated by the inspection record. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the product and product capability records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the product record."
export const e2_1_4_7: Element = {
  id: "2.1.4.7", level: 4, parent: E2_1_4,
  pcf_id: 11747,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ControlTemplate, { of: Product, words: "the quality of a product before it reaches customers" }, {
    risk: proposed([{ record: Risk }, { record: Bug }], TEMPLATE_DRAFT),
    check: proposed({ record: Product }, TEMPLATE_DRAFT),
    by: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    when: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Inspection }, TEMPLATE_DRAFT),
    failed: proposed({ record: Inspection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess the sustainability of defined criterion for product / service delivery to customers", DEFINITION_CUE, 0.93),
  arrows: derived(readersOfWhatItWrites),
};
