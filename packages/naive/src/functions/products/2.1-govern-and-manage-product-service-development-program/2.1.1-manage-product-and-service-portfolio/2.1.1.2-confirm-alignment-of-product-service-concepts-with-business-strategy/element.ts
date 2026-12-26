import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_1, E2_1_1_2 } from "../../../handles.ts";
import { ConceptSelectionDecision, PortfolioAlignment, PortfolioAlignmentComputation, ProductsAgent } from "../../../../shared/owed.ts";
import { AnatomyInput } from "../../../../../records/types/anatomy-input.record.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 10066, name: "Confirm alignment of product/service concepts with business strategy"
// APQC PCF 8.0, element 10066, definition: "Checking the alignment of product/service portfolio, and its individual offerings, with the organization's overall strategy and planning for the development of new or revised solutions. Conduct reality checks on new product/service concepts prior to committing significant investment to ensure that the revamped solutions' portfolio is in line with the overall business strategy, aligns organizational processes for their development, and creates a plan for assimilating these changes in the organization's offerings. Enlist senior management executives."
// Ours, printed from the slots below, name: "Carry out the assessment of a product idea's fit with the business strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of a product idea's fit with the business strategy, so that whether a product idea's fit with the business strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the product record and the product capability record. It is held against the goal record and the value proposition record. The evidence is stated by the anatomy input record, the strategic initiative record and the business model record. What was found is stated by portfolio alignment, which activity 2.1.1.2 computes. Who judges is stated by the decision rights record. What is done about it is stated by the concept selection decision. It starts when the intake of a new business is finished, a new capability is proposed, Strategy asks to refine a business unit or the portfolio review falls due. It reads the product, product capability, goal, strategic initiative, value proposition and business model records. It is held to the goal and value proposition records. The products agent performs it. It writes the anatomy input record. It computes portfolio alignment."
export const e2_1_1_2: Element = {
  id: "2.1.1.2", level: 4, parent: E2_1_1,
  pcf_id: 10066,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "a product idea's fit with the business strategy" }, {
    of: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: ValueProposition }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: AnatomyInput }, { record: StrategicInitiative }, { record: BusinessModel }], TEMPLATE_DRAFT),
    found: proposed({ computed: PortfolioAlignmentComputation, from: E2_1_1_2 }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AnatomyInput, type: "stored", place: "inside" },
    { record: PortfolioAlignment, type: "computed", place: "inside", by: PortfolioAlignmentComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: ValueProposition, place: "inside" },
    { record: BusinessModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Goal, source: E2_1_1 },
    { ref: ValueProposition, source: E2_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure that the revamped solutions ' portfolio is in line with the overall business strategy", DEFINITION_CUE, 0.97),
  arrows: derived(readersOfWhatItWrites),
};
