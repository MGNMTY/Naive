import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { BusinessConcept } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_1 } from "../../../handles.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";
import { Venture } from "../../../../../records/types/venture.record.ts";

// APQC PCF 8.0, element 10044, name: "Define current business"
// APQC PCF 8.0, element 10044, definition: "Defining the status quo relating to the de facto core of what the business is. Reflect over the fundamental essence of what the business accomplishes and the manner in which it operates. Look beyond the obvious solution capabilities to delineate capacities that form the basis of the business engine. Involve senior executives and management personnel and possibly professional services providers."
// Ours, printed from the slots below, name: "Describe the business concept of today's business"
// Ours, printed from the slots below, definition: "Describe the business concept of today's business, so that every later choice can be held against what today's business is, and what it is not. Which customers it serves is stated by the stakeholder profile record. The need it meets is stated by the validation problem record. How it meets the need is stated by the product record. How it earns is stated by the product record. What it will not do is stated by nothing, because the draft tells what the business does, and the values say later what it will not do. It is settled by nothing, because the draft is only a start for the mission, and the mission is what a person settles. It starts when the vision is accepted or the founder opens the business strategy document. It reads the product, stakeholder profile and validation problem records. It is held to the decision rights record. The strategy agent performs it. It writes the mission record."
export const e1_2_1_1: Element = {
  id: "1.2.1.1", level: 4, parent: E1_2_1,
  pcf_id: 10044,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessConcept, { of: Venture, words: "today's business" }, {
    customers: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    means: proposed({ record: Product }, TEMPLATE_DRAFT),
    earning: proposed({ record: Product }, TEMPLATE_DRAFT),
    limits: proposed({ none: "the draft tells what the business does, and the values say later what it will not do" }, TEMPLATE_DRAFT),
    settled_by: proposed({ none: "the draft is only a start for the mission, and the mission is what a person settles" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Mission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to delineate capacities that form the basis of the business engine", DEFINITION_CUE, 0.74, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
