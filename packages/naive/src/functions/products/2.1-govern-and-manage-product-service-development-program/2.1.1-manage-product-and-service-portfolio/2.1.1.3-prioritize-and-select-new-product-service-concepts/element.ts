import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_1, E2_1_1_2 } from "../../../handles.ts";
import { ConceptSelectionDecision, Founder, PortfolioAlignment, PortfolioAlignmentComputation, VenturePhaseControl } from "../../../../shared/owed.ts";
import { AnatomyAnswers } from "../../../../../records/types/anatomy-answers.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 10074, name: "Prioritize and select new product/service concepts"
// APQC PCF 8.0, element 10074, definition: "Selecting from among the potential new/revised solutions and capitalizing on market opportunities so that they meet the cost and quality prerequisites. Create an index of product/service concepts, and arrange them in order of preference. Base prioritization on adherence to Plan and develop cost and quality targets [10073], and choose options that would comprise the revised solution portfolio."
// Ours, printed from the slots below, name: "Make the decision about which product ideas to take up first"
// Ours, printed from the slots below, definition: "Make the decision about which product ideas to take up first, so that the choice about which product ideas to take up first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the concept selection decision. What could be chosen is stated by the product capability record. The options are judged by the goal record and the strategic initiative record. What is known about each option is stated by the anatomy answers record and portfolio alignment, which activity 2.1.1.2 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the product record and the product capability record. It starts when the anatomy answers record is written or the portfolio alignment record is written. It reads the product, product capability, anatomy answers, portfolio alignment, goal and strategic initiative records. It is held to the goal, decision rights and venture phase records. The founder performs it. It writes the product capability and product records. It records the concept selection decision."
export const e2_1_1_3: Element = {
  id: "2.1.1.3", level: 4, parent: E2_1_1,
  pcf_id: 10074,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: ProductCapability, words: "which product ideas to take up first" }, {
    question: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: StrategicInitiative }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: AnatomyAnswers }, { computed: PortfolioAlignmentComputation, from: E2_1_1_2 }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Product }, { record: ProductCapability }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProductCapability, type: "stored", place: "inside" },
    { record: Product, type: "stored", place: "inside" },
    { record: ConceptSelectionDecision, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: AnatomyAnswers, place: "inside" },
    { record: PortfolioAlignment, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Goal, source: E2_1_1 },
    { ref: DecisionRights, source: E2_1_1 },
    { ref: VenturePhaseControl, source: E2_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
