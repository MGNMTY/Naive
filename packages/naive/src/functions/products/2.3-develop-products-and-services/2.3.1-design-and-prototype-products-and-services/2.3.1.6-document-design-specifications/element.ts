import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { AccessAndRetentionDecision, ProductsAgent } from "../../../../shared/owed.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";

// APQC PCF 8.0, element 10086, name: "Document design specifications"
// APQC PCF 8.0, element 10086, definition: "Documenting requirements to meet in the design of new or revised products/services. Specify technical, quality, and costing requirements, as well as ergonomic, safety, and servicing requirements for such products/services. Ensure the information presented can be understood by the personnel executing the design and includes examples, anecdotal references, and illustrations."
// Ours, printed from the slots below, name: "Keep the information about each version of a product's design"
// Ours, printed from the slots below, definition: "Keep the information about each version of a product's design, so that anyone who may see it can rely on what is on record about each version of a product's design. What it says is stated by the product capability record. Where it comes from is stated by the requirement record. What it is used for is stated by the project record. That it is right is shown by the requirement record. Who may see and change it is stated by the access and retention decision. How long it is kept is stated by nothing, because an old version is kept and no record sets an end. It starts when a capability's requirements are accepted or a bug is reported. It reads the product capability and requirement records. It is held to the requirement record. The products agent performs it. It writes the product capability record."
export const e2_3_1_6: Element = {
  id: "2.3.1.6", level: 4, parent: E2_3_1,
  pcf_id: 10086,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: ProductCapability, words: "each version of a product's design" }, {
    holds: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    source: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Project }, TEMPLATE_DRAFT),
    correct: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    access: proposed({ decision: AccessAndRetentionDecision }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "an old version is kept and no record sets an end" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Requirement, source: E2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
