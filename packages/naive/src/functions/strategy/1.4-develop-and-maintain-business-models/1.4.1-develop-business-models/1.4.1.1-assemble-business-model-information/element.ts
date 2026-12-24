import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_4_1 } from "../../../handles.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { BusinessModel } from "../../../../../records/types/business-model.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { ValidationSolution } from "../../../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

// APQC PCF 8.0, element 20946, name: "Assemble business model information"
// APQC PCF 8.0, element 20946, definition: "Collecting all relevant materials needed to develop the business model, so that it can adequately model its processes."
// Ours, printed from the slots below, name: "Gather the information about how the business earns and spends"
// Ours, printed from the slots below, definition: "Gather the information about how the business earns and spends, so that anyone who may see it can rely on what is on record about how the business earns and spends. What it says is stated by the business model record. Where it comes from is stated by the value proposition record, the stakeholder profile record, the product record, the validation pricing record, the validation solution record, the competitor record, the budget record and the money summary record. What it is used for is stated by the business model record. That it is right is shown by the validation pricing record and the validation solution record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no record says how long what was gathered is kept. It starts when the value proposition is accepted. It reads the value proposition, stakeholder profile, constraints, product, budget, money summary, competitor, validation pricing and validation solution records. It is held to the business model governance record. The strategy agent performs it. It writes the business model record."
export const e1_4_1_1: Element = {
  id: "1.4.1.1", level: 4, parent: E1_4_1,
  pcf_id: 20946,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BusinessModel, words: "how the business earns and spends" }, {
    holds: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    source: proposed([{ record: ValueProposition }, { record: StakeholderProfile }, { record: Product }, { record: ValidationPricing }, { record: ValidationSolution }, { record: Competitor }, { record: Budget }, { record: MoneySummary }], TEMPLATE_DRAFT),
    used_for: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
    correct: proposed([{ record: ValidationPricing }, { record: ValidationSolution }], TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no record says how long what was gathered is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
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
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
