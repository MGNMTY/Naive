import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_3_1, E2_3_1_1 } from "../../../handles.ts";
import { MoneySummaryComputation, ProductsAgent, ProjectAndTeamRequest, TechnologyAssessment } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";

// APQC PCF 8.0, element 10084, name: "Prepare high-level business case and technical assessment"
// APQC PCF 8.0, element 10084, definition: "Preparing a business-level business case and a technical feasibility assessment in order to move the product/service projects forward. Weigh the costs and benefits of designing, developing, and evaluating the shortlisted product/service concepts. Prepare a business case to justify the product/service projects. Conduct a technical appraisal to ensure that the organization has the technical know-how and resources to further develop these concepts."
// Ours, printed from the slots below, name: "Prepare the assessment of the business case for building a product"
// Ours, printed from the slots below, definition: "Prepare the assessment of the business case for building a product, so that whether the business case for building a product is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record. It is held against the budget record and the goal record. The evidence is stated by the validation pricing record and money summary, which activity 9.7.2.1 computes. What was found is stated by the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by a project and team request that activity 2.3.1.1 raises. Its other object is the assessment of the business's ability to build a product, so that whether the business's ability to build a product is good enough is known from evidence, and something is done about it. What is looked at is stated by the product capability record and the team plan record. It is held against the requirement record. The evidence is stated by the technology assessment record. What was found is stated by the product capability record. Who judges is stated by the decision rights record. What is done about it is stated by a project and team request that activity 2.3.1.1 raises. It starts when a capability's requirements are accepted or a bug is reported. It reads the product, product capability, requirement, validation pricing, budget and money summary records. It is held to the requirement and decision rights records. The products agent performs it. It writes the product capability record."
export const e2_3_1_2: Element = {
  id: "2.3.1.2", level: 4, parent: E2_3_1,
  pcf_id: 10084,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(AssessmentTemplate, { of: ProductCapability, words: "the business case for building a product" }, {
    of: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    against: proposed([{ record: Budget }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: ValidationPricing }, { computed: MoneySummaryComputation }], TEMPLATE_DRAFT),
    found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ request: ProjectAndTeamRequest, raised_by: E2_3_1_1 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(AssessmentTemplate, { of: ProductCapability, words: "the business's ability to build a product" }, {
      of: proposed([{ record: ProductCapability }, { record: TeamPlan }], TEMPLATE_DRAFT),
      against: proposed({ record: Requirement }, TEMPLATE_DRAFT),
      evidence: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
      found: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
      by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
      next: proposed({ request: ProjectAndTeamRequest, raised_by: E2_3_1_1 }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProductCapability, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("move the product / service projects forward", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
