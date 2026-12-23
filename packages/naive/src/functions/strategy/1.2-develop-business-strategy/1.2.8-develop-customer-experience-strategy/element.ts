import { E6_2_1, E6_2_2 } from "../../../customer-service/handles.ts";
import { E8_1_6 } from "../../../it/handles.ts";
import { E3_5_2, E3_5_6, E3_5_7, E3_5_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_2, E5_3_3, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { CustomerExperienceStrategy, ProductSatisfactionComputation, StakeholderProfile, StrategyAgent } from "../../../shared/owed.ts";
import { E1_2 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MarketingBrand } from "../../../../records/types/marketing-brand.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ValidationFeedback } from "../../../../records/types/validation-feedback.record.ts";
import { ValidationInterview } from "../../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";

const CustomerProfileAccepted = owed("customer-profile-accepted", "trigger", "an event with no module yet", "the customer profile is accepted");
const BugsCrossedLine = owed("bugs-crossed-line", "trigger", "an event with no module yet", "bugs cross a line");

// APQC PCF 8.0, element 19959, name: "Develop customer experience strategy"
// APQC PCF 8.0, element 19959, definition: "Defining a roadmap to meet customer expectations while considering how it will affect the business."
// Ours, printed from the slots below, name: "Develop the strategy for how customers experience the business"
// Ours, printed from the slots below, definition: "Develop the strategy for how customers experience the business, so that the separate choices about how customers experience the business pull the same way. The goal it serves is stated by the customer experience strategy record and the goal record. What stands in the way is stated by the bug record and the validation feedback record. The approach chosen is stated by the customer experience strategy record. What it chooses not to do is stated by nothing, because no record says which kinds of experience the business chooses not to give. Why it should work is stated by the validation interview record and the validation problem record. Whether it works is seen from product satisfaction, which activity 6.5.3.4 computes. It is settled, and changed, only by the decision rights record. It starts when the customer profile is accepted or bugs cross a line. It reads the stakeholder profile, validation problem, validation interview, validation feedback, product, product capability, bug and marketing brand records. The strategy agent performs it. It writes the customer experience strategy record."
export const e1_2_8: Element = {
  id: "1.2.8", level: 3, parent: E1_2,
  pcf_id: 19959,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CustomerExperienceStrategy, words: "how customers experience the business" }, {
    end: proposed([{ record: CustomerExperienceStrategy }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed([{ record: Bug }, { record: ValidationFeedback }], TEMPLATE_DRAFT),
    approach: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "no record says which kinds of experience the business chooses not to give" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValidationInterview }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ProductSatisfactionComputation }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerExperienceStrategy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: ValidationFeedback, place: "inside" },
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Bug, place: "inside" },
    { record: MarketingBrand, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CustomerProfileAccepted },
    { kind: "event", ref: BugsCrossedLine },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet customer expectations while considering how it will affect the business", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E3_5_7,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E6_2_1,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
