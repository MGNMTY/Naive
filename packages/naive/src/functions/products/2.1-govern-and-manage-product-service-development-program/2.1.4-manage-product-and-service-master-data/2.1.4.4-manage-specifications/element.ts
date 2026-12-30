import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../handles.ts";
import { AccessAndRetentionDecision, DataAccessDecision, ProductsAgent } from "../../../../shared/owed.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 11744, name: "Manage specifications"
// APQC PCF 8.0, element 11744, definition: "Direct, supervise, and control the product/service details necessary to execute the process. Adhere to details and descriptions for product/service through identified or guided parameters towards final outcome in the market with due critical analysis formed on organizational objectives."
// Ours, printed from the slots below, name: "Keep the information about what a product is and does, in exact terms"
// Ours, printed from the slots below, definition: "Keep the information about what a product is and does, in exact terms, so that anyone who may see it can rely on what is on record about what a product is and does, in exact terms. What it says is stated by the product record. Where it comes from is stated by the product capability record. What it is used for is stated by the project record. That it is right is shown by the requirement record. Who may see and change it is stated by the data access decision. How long it is kept is stated by the access and retention decision. It starts when a capability moves to building, a capability moves to live, a supplier changes, a software release changes or someone asks for access to product data. It reads the product and product capability records. It is held to the term engine (EE-095) for classification terms and disclosure levels records. The products agent performs it. It writes the product record."
export const e2_1_4_4: Element = {
  id: "2.1.4.4", level: 4, parent: E2_1_4,
  pcf_id: 11744,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Product, words: "what a product is and does, in exact terms" }, {
    holds: proposed({ record: Product }, TEMPLATE_DRAFT),
    source: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Project }, TEMPLATE_DRAFT),
    correct: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    access: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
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
  purpose: proposed("to execute the process", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
