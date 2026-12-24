import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_2 } from "../../../handles.ts";
import { ConceptSelectionDecision, ProductsAgent, StakeholderProfile, TechnologyAssessment } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";

// APQC PCF 8.0, element 19988, name: "Evaluate new product/service inputs and requirements"
// APQC PCF 8.0, element 19988, definition: "Assessing and reviewing the required inputs and necessary elements such as automation, technology, hardware installation, regulatory requirements, certifications, etc., for new products/services through defined process and analysis."
// Ours, printed from the slots below, name: "Carry out the assessment of what a new product idea is worth for the effort it takes"
// Ours, printed from the slots below, definition: "Carry out the assessment of what a new product idea is worth for the effort it takes, so that whether what a new product idea is worth for the effort it takes is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against the goal record. The evidence is stated by the stakeholder profile record and the technology assessment record. What was found is stated by the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by the concept selection decision. It starts when feedback arrives, a support case arrives, a bug is reported or the founder names an idea in a meeting. It reads the product capability, goal, stakeholder profile and technology assessment records. It is held to the goal record. The products agent performs it. It writes the product capability record."
export const e2_2_2_3: Element = {
  id: "2.2.2.3", level: 4, parent: E2_2_2,
  pcf_id: 19988,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "what a new product idea is worth for the effort it takes" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: StakeholderProfile }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: TechnologyAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Goal, source: E2_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
