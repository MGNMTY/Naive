import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_1 } from "../../../handles.ts";
import { ConceptSelectionDecision, OpenProjectRequest, ProductsAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { AnatomyAnswers } from "../../../../../records/types/anatomy-answers.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ValidationPlan } from "../../../../../records/types/validation-plan.record.ts";

// APQC PCF 8.0, element 10076, name: "Plan for product/service offering modifications"
// APQC PCF 8.0, element 10076, definition: "Developing a programmatic procedure for changing products/services while paying heed to all stakeholders involved and the prerequisites identified. Create a plan for changing the existing portfolio of solution offerings. Develop a systematic program for the design, processing, and delivery of the new product/service concepts. Construct project-flow diagrams. Identify the stakeholders involved and personnel responsible for each stage, as well as the necessary decisions. Earmark the budgetary outlay, and conduct any strategic planning required."
// Ours, printed from the slots below, name: "Write the plan for changing what is on sale"
// Ours, printed from the slots below, definition: "Write the plan for changing what is on sale, so that those who work on changing what is on sale reach one result by a date, and each knows their part. The result it is meant to reach is stated by the concept selection decision. The work that gets there is stated by the product record. Who does each part is stated by the project record. By when each part is done is stated by the project record. The money and hours it may use are stated by the budget record. What it takes for granted is stated by the validation plan record. Whether it is on course is seen from the project record. It is approved only by the decision rights record. It starts when the anatomy answers record is written or the concept selection decision is taken. It reads the product, anatomy answers, concept selection, stakeholder profile and budget records. It is held to the goal, value proposition, decision rights and venture phase records. The products agent performs it. It writes the product record. It raises a request to open project."
export const e2_1_1_6: Element = {
  id: "2.1.1.6", level: 4, parent: E2_1_1,
  pcf_id: 10076,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.53), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Product, words: "changing what is on sale" }, {
    result: proposed({ decision: ConceptSelectionDecision }, TEMPLATE_DRAFT),
    work: proposed({ record: Product }, TEMPLATE_DRAFT),
    who: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    progress: proposed({ record: Project }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Product, type: "stored", place: "inside" },
    { record: OpenProjectRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: AnatomyAnswers, place: "inside" },
    { record: ConceptSelectionDecision, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
