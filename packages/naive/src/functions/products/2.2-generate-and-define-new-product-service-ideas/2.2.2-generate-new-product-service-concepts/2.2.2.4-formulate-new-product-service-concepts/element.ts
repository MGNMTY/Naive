import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_2 } from "../../../handles.ts";
import { ConceptSelectionDecision, ProductsAgent, TechnologyAssessment, VenturePhaseControl } from "../../../../shared/owed.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationPlan } from "../../../../../records/types/validation-plan.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 19989, name: "Formulate new product/service concepts"
// APQC PCF 8.0, element 19989, definition: "Devising ideas and elements necessary for thoughts on new product/service development."
// Ours, printed from the slots below, name: "Shape each idea for a new product that is worth building"
// Ours, printed from the slots below, definition: "Shape each idea for a new product that is worth building, so that a good idea for a new product that is worth building is not lost, and a weak one is dropped early. The thing itself is stated by the product capability record. Who had it is stated by the product capability record. The need it would meet is stated by the validation problem record. What it could be worth is stated by the product capability record. The cheapest way to find out is stated by the validation plan record and the technology assessment record. Whether it is taken up, kept or dropped is stated by the concept selection decision. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product capability, product and technology assessment records. It is held to the venture phase record. The products agent performs it. It writes the product capability record."
export const e2_2_2_4: Element = {
  id: "2.2.2.4", level: 4, parent: E2_2_2,
  pcf_id: 19989,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("shape", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ProductCapability, words: "a new product that is worth building" }, {
    what: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    from: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    worth: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    test: proposed([{ record: ValidationPlan }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    fate: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Product, place: "inside" },
    { record: TechnologyAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: VenturePhaseControl, source: E2_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
