import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10085, name: "Develop product/service design specifications"
// APQC PCF 8.0, element 10085, definition: "Creating design specifications. Create specifications for the design of new or revised product/service concepts as a measure to meet during development. Have the senior functional-level solutioning or design staff create a framework of compliance standards for these products/services."
// Ours, printed from the slots below, name: "Write the design of a product in full detail"
// Ours, printed from the slots below, definition: "Write the design of a product in full detail, so that whoever makes a product in full detail knows what to make, and it does what it is for once made. What it must do is stated by the requirement record. Its parts, and how they fit, are stated by the product capability record. How it behaves in use is stated by the product capability record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by the product capability record. That it works is shown by the project record. It is approved only by the decision rights record. It starts when a capability's requirements are accepted or a bug is reported. It reads the product, product capability and requirement records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_3: Element = {
  id: "2.3.1.3", level: 4, parent: E2_3_1,
  pcf_id: 10085,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product in full detail" }, {
    does: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    made_of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    behaves: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: Project }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Requirement, source: E2_3_1 },
    { ref: DecisionRights, source: E2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
