import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../handles.ts";
import { ProductsAgent, TermEngineControl } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { CustomsDeclaration } from "../../../../../records/types/customs-declaration.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Ontology } from "../../../../../records/types/ontology.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 11746, name: "Manage product/material classification"
// APQC PCF 8.0, element 11746, definition: "Controlling the details of the product and the input materials. Manage classification throughout the production process, and for future accessibility to new product development or product enrichment."
// Ours, printed from the slots below, name: "Manage the classification of products and materials"
// Ours, printed from the slots below, definition: "Manage the classification of products and materials, so that two people put the same products and materials in the same group. The groups are stated by the product record. Which group is part of which is stated by the ontology record. What puts a thing in a group is stated by the ontology record. Who relies on it is stated by the customs declaration record. It is changed only by the decision rights record. It starts when the bill of materials record is written. It reads the product and bill of materials records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the product record."
export const e2_1_4_6: Element = {
  id: "2.1.4.6", level: 4, parent: E2_1_4,
  pcf_id: 11746,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ClassificationTemplate, { of: Product, words: "products and materials" }, {
    groups: proposed({ record: Product }, TEMPLATE_DRAFT),
    order: proposed({ record: Ontology }, TEMPLATE_DRAFT),
    test: proposed({ record: Ontology }, TEMPLATE_DRAFT),
    used_by: proposed({ record: CustomsDeclaration }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Product, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
