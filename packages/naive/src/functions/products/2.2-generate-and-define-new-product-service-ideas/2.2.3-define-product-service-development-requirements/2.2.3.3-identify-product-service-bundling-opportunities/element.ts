import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_3, E2_2_3_3 } from "../../../handles.ts";
import { ConceptSelectionDecision, ConsiderBundleRequest, ProductsAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";

// APQC PCF 8.0, element 17389, name: "Identify product/service bundling opportunities"
// APQC PCF 8.0, element 17389, definition: "Establishing areas of growth and further development of product/service mix, customization, market based changes, etc., to further demonstrate value to the customer in the competition."
// Ours, printed from the slots below, name: "Find each idea for selling several products together as one"
// Ours, printed from the slots below, definition: "Find each idea for selling several products together as one, so that a good idea for selling several products together as one is not lost, and a weak one is dropped early. The thing itself is stated by a request to consider bundle that activity 2.2.3.3 raises. Who had it is stated by the opportunity record. The need it would meet is stated by the stakeholder profile record. What it could be worth is stated by the opportunity record. The cheapest way to find out is stated by nothing, because no record says how a bundle is tried out before it is offered. Whether it is taken up, kept or dropped is stated by the concept selection decision. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the product capability, opportunity and stakeholder profile records. It is held to the obligation and term engine (EE-095) for classification terms records. The products agent performs it. It raises a request to consider bundle."
export const e2_2_3_3: Element = {
  id: "2.2.3.3", level: 4, parent: E2_2_3,
  pcf_id: 17389,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.48), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Product, words: "selling several products together as one" }, {
    what: proposed({ request: ConsiderBundleRequest, raised_by: E2_2_3_3 }, TEMPLATE_DRAFT),
    from: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    need: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    worth: proposed({ record: Opportunity }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a bundle is tried out before it is offered" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ConsiderBundleRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
