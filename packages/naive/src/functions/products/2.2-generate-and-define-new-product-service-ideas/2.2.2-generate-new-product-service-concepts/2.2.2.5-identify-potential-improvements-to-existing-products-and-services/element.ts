import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_2 } from "../../../handles.ts";
import { ConceptSelectionDecision, ProductsAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationPlan } from "../../../../../records/types/validation-plan.record.ts";

// APQC PCF 8.0, element 10068, name: "Identify potential improvements to existing products and services"
// APQC PCF 8.0, element 10068, definition: "Defining potential enhancements to current products/services in order to take advantage of a shift in market expectations. Identify how the existing line of products/services may be revised--through enhancements to individual solutions or across-the-board renovations--in order to capitalize on present opportunities in the market."
// Ours, printed from the slots below, name: "Find each idea for improving a product already on sale"
// Ours, printed from the slots below, definition: "Find each idea for improving a product already on sale, so that a good idea for improving a product already on sale is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record. Who had it is stated by the validation feedback record, the support case record and the bug record. The need it would meet is stated by the support case record and the competitor record. What it could be worth is stated by the product capability record. The cheapest way to find out is stated by the validation plan record. Whether it is taken up, kept or dropped is stated by the concept selection decision. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product, product capability, bug, support case, validation feedback and competitor records. It is held to the goal record. The products agent performs it. It writes the product capability record."
export const e2_2_2_5: Element = {
  id: "2.2.2.5", level: 4, parent: E2_2_2,
  pcf_id: 10068,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Product, words: "improving a product already on sale" }, {
    what: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    from: proposed([{ record: ValidationFeedback }, { record: SupportCase }, { record: Bug }], TEMPLATE_DRAFT),
    need: proposed([{ record: SupportCase }, { record: Competitor }], TEMPLATE_DRAFT),
    worth: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    test: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Competitor, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Goal, source: E2_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("capitalize on present opportunities in the market", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
