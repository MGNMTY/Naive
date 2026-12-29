import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_3_1_8 } from "../../../../handles.ts";
import { ProductsAgent } from "../../../../../shared/owed.ts";
import { Constraints } from "../../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../../records/types/product.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../../records/types/requirement.record.ts";
import { SupportPolicy } from "../../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 16820, name: "Design for product servicing"
// APQC PCF 8.0, element 16820, definition: "Creating product application service view to allow for product servicing and refurbishing."
// Ours, printed from the slots below, name: "Make the design of a product that can be serviced and repaired"
// Ours, printed from the slots below, definition: "Make the design of a product that can be serviced and repaired, so that whoever makes a product that can be serviced and repaired knows what to make, and it does what it is for once made. What it must do is stated by the requirement record and the support policy record. Its parts, and how they fit, are stated by the project record. How it behaves in use is stated by the project record. What it must stay within is stated by the requirement record and the constraints record. Why this was chosen is stated by nothing, because no record says why one design was chosen over another. That it works is shown by the project record. It is approved only by the decision rights record. It starts when the product capability record is written. It reads the product, product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the project record."
export const e2_3_1_8_2: Element = {
  id: "2.3.1.8.2", level: 5, parent: E2_3_1_8,
  pcf_id: 16820,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: ProductCapability, words: "a product that can be serviced and repaired" }, {
    does: proposed([{ record: Requirement }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    made_of: proposed({ record: Project }, TEMPLATE_DRAFT),
    behaves: proposed({ record: Project }, TEMPLATE_DRAFT),
    limits: proposed([{ record: Requirement }, { record: Constraints }], TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why one design was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: Project }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
