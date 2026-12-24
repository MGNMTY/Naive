import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DesignTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_8 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";

// APQC PCF 8.0, element 19971, name: "Design customer experience support structure"
// APQC PCF 8.0, element 19971, definition: "Creating a roadmap for customer experience support with an overall approach, process flow, and impact timeframe."
// Ours, printed from the slots below, name: "Draw up the design of the support behind the customer experience"
// Ours, printed from the slots below, definition: "Draw up the design of the support behind the customer experience, so that whoever makes the support behind the customer experience knows what to make, and it does what it is for once made. What it must do is stated by the customer experience strategy record. Its parts, and how they fit, are stated by the customer experience strategy record. How it behaves in use is stated by the customer experience strategy record. What it must stay within is stated by the product capability record. Why this was chosen is stated by nothing, because no record says why this kind of support was chosen over another. That it works is shown by nothing, because nothing shows yet that the support works for customers. It is approved only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the customer experience strategy and product capability records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8_3: Element = {
  id: "1.2.8.3", level: 4, parent: E1_2_8,
  pcf_id: 19971,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DesignTemplate, { of: CustomerExperienceStrategy, words: "the support behind the customer experience" }, {
    does: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    made_of: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    behaves: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    limits: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    why: proposed({ none: "no record says why this kind of support was chosen over another" }, TEMPLATE_DRAFT),
    shown_by: proposed({ none: "nothing shows yet that the support works for customers" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
