import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { BusinessModelTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BusinessModelGovernanceDecision, StakeholderProfile, StrategyAgent, ValuePropositionAccepted } from "../../../shared/owed.ts";
import { E1, E1_4, E1_4_2 } from "../../handles.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { BusinessModel } from "../../../../records/types/business-model.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { ValidationSolution } from "../../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 20945, name: "Develop business models"
// APQC PCF 8.0, element 20945, definition: "Creating an economic model that describes the goals of an organization, and the business processes needed to achieve those goals. This involves information gathering, securing necessary approvals and authorizations, integrating with preexisting models, including the general business concept [10002] and business strategy [10015], and formally accepting the model as the basis for organization's day- to-day operations."
// Ours, printed from the slots below, name: "Build and adopt the business model of the business"
// Ours, printed from the slots below, definition: "Build and adopt the business model of the business, so that the business can be seen to earn more than it costs before it is built out. Who pays, and who uses, is stated by the stakeholder profile record and the validation pricing record. What they get is stated by the value proposition record. How it reaches them is stated by the business model record. How it earns is stated by the business model record and the validation pricing record. What it takes to run is stated by the business model record and the budget record. What must be true for it to work is stated by the bet record and the validation solution record. It starts when the value proposition is accepted. It reads the value proposition, stakeholder profile, constraints, product, budget, money summary, competitor, validation pricing and validation solution records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_1: Element = {
  id: "1.4.1", level: 3, parent: E1_4,
  pcf_id: 20945,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("build and adopt", TEMPLATE_DRAFT) },
  object: proposed(objectOf(BusinessModelTemplate, { of: BusinessModel, words: "the business" }, {
    customers: proposed([{ record: StakeholderProfile }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    value: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    reaches: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    earns: proposed([{ record: BusinessModel }, { record: ValidationPricing }], TEMPLATE_DRAFT),
    takes: proposed([{ record: BusinessModel }, { record: Budget }], TEMPLATE_DRAFT),
    must_be_true: proposed([{ record: Bet }, { record: ValidationSolution }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: BusinessModelGovernanceDecision, source: E1 }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ValuePropositionAccepted }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_4_2,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
