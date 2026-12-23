import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_1 } from "../../../handles.ts";
import { ConceptSelectionDecision, ProductsAgent, TechnologyAssessment } from "../../../../shared/owed.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";

// APQC PCF 8.0, element 10072, name: "Assess feasibility of integrating new leading technologies into product/service concepts"
// APQC PCF 8.0, element 10072, definition: "Appraising the feasibility of integrating new technologies, whether developed as a custom solution or adopted from an external source, into revised portfolio of solution offerings. Examine recently developed technological advances for suitability to incorporate them into the concept of revised and/or new solution offerings. Enlist senior management, in consultation with in-house personnel responsible for the design, processing, and delivery of these solutions, as well as key supply-chain stakeholders."
// Ours, printed from the slots below, name: "Carry out the assessment of a new technology's fit with a planned product"
// Ours, printed from the slots below, definition: "Carry out the assessment of a new technology's fit with a planned product, so that whether a new technology's fit with a planned product is good enough is known from evidence, and something is done about it. What is looked at is stated by the technology assessment record and the product capability record. It is held against the constraints record. The evidence is stated by the technology assessment record. What was found is stated by the technology assessment record and the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by the concept selection decision. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, product capability and constraints records. It is held to the constraints record. The products agent performs it. It writes the product capability and technology assessment records."
export const e2_2_1_3: Element = {
  id: "2.2.1.3", level: 4, parent: E2_2_1,
  pcf_id: 10072,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: TechnologyAssessment, words: "a new technology's fit with a planned product" }, {
    of: proposed([{ record: TechnologyAssessment }, { record: ProductCapability }], TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    found: proposed([{ record: TechnologyAssessment }, { record: ProductCapability }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: TechnologyAssessment, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Constraints, source: E2_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to incorporate them into the concept of revised and/or new solution offerings", DEFINITION_CUE, 0.85, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
