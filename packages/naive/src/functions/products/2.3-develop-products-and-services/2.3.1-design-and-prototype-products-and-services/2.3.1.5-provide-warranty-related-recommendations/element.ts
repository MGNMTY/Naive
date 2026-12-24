import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1 } from "../../../handles.ts";
import { ProductsAgent, WarrantyPerformanceComputation, WarrantyPolicy } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 16817, name: "Provide warranty-related recommendations"
// APQC PCF 8.0, element 16817, definition: "Providing warranty plan and pricing specifications for recommendation."
// Ours, printed from the slots below, name: "Recommend the policy on the length and price of a new product's warranty"
// Ours, printed from the slots below, definition: "Recommend the policy on the length and price of a new product's warranty, so that every case of the length and price of a new product's warranty is decided the same way, without asking each time. The rules are stated by the warranty policy record. Whom and what they bind is stated by the product record and the product capability record. The figures it fixes are stated by the warranty policy record and the validation pricing record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from warranty performance, which activity 6.5.4.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because no date is set to read a recommendation again. It starts when the product capability record is written. It reads the warranty policy, product, product capability, bug and validation pricing records. It is held to the requirement and decision rights records. The products agent performs it. It writes the warranty policy record."
export const e2_3_1_5: Element = {
  id: "2.3.1.5", level: 4, parent: E2_3_1,
  pcf_id: 16817,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("recommend", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: WarrantyPolicy, words: "the length and price of a new product's warranty" }, {
    rules: proposed({ record: WarrantyPolicy }, TEMPLATE_DRAFT),
    binds: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    limits: proposed([{ record: WarrantyPolicy }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: WarrantyPerformanceComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "no date is set to read a recommendation again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: WarrantyPolicy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WarrantyPolicy, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: ValidationPricing, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
