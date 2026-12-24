import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_2 } from "../../../handles.ts";
import { ProductsAgent } from "../../../../shared/owed.ts";
import { Bug } from "../../../../../records/types/bug.record.ts";
import { FounderIdea } from "../../../../../records/types/founder-idea.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { ValidationFeedback } from "../../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../../records/types/validation-interview.record.ts";

// APQC PCF 8.0, element 19986, name: "Gather new product/service ideas and requirements"
// APQC PCF 8.0, element 19986, definition: "Collecting necessary items, documents, regulatory requirements, etc., based on Generate and define new product/service ideas [19698]"
// Ours, printed from the slots below, name: "Gather each idea for a new product as customers and staff raise it"
// Ours, printed from the slots below, definition: "Gather each idea for a new product as customers and staff raise it, so that a good idea for a new product as customers and staff raise it is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record. Who had it is stated by the validation feedback record, the validation interview record, the support case record and the founder idea record. The need it would meet is stated by the validation interview record and the support case record. What it could be worth is stated by nothing, because an idea that has just come in has not been weighed yet. The cheapest way to find out is stated by nothing, because an idea that has just come in has no test yet. Whether it is taken up, kept or dropped is stated by the product capability record. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product capability, validation feedback, validation interview, support case and bug records. It is held to the goal and venture phase records. The products agent performs it. It writes the product capability record."
export const e2_2_2_1: Element = {
  id: "2.2.2.1", level: 4, parent: E2_2_2,
  pcf_id: 19986,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IdeaTemplate, { of: ProductCapability, words: "a new product as customers and staff raise it" }, {
    what: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    from: proposed([{ record: ValidationFeedback }, { record: ValidationInterview }, { record: SupportCase }, { record: FounderIdea }], TEMPLATE_DRAFT),
    need: proposed([{ record: ValidationInterview }, { record: SupportCase }], TEMPLATE_DRAFT),
    worth: proposed({ none: "an idea that has just come in has not been weighed yet" }, TEMPLATE_DRAFT),
    test: proposed({ none: "an idea that has just come in has no test yet" }, TEMPLATE_DRAFT),
    fate: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
