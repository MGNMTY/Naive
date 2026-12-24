import { E3_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";

// APQC PCF 8.0, element 10155, name: "Confirm marketing alignment to business strategy"
// APQC PCF 8.0, element 10155, definition: "Ensuring corroboration of the marketing strategy and the organizational strategy. Ensure the organization's marketing strategy/plan aligns with the overall business strategy. Fine-tune the marketing plan according to the organizational strategy."
// Ours, printed from the slots below, name: "Carry out the assessment of the marketing plan's fit with the business's strategy"
// Ours, printed from the slots below, definition: "Carry out the assessment of the marketing plan's fit with the business's strategy, so that whether the marketing plan's fit with the business's strategy is good enough is known from evidence, and something is done about it. What is looked at is stated by the marketing plan record. It is held against the goal record. The evidence is stated by the marketing plan record. What was found is stated by the marketing plan record. Who judges is stated by the decision rights record. What is done about it is stated by the marketing plan record. It starts when the marketing plan's objectives are approved or Finance opens a budget period. It reads the marketing plan and goal records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the marketing plan record."
export const e3_3_2_1: Element = {
  id: "3.3.2.1", level: 4, parent: E3_3_2,
  pcf_id: 10155,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.58), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: MarketingPlan, words: "the marketing plan's fit with the business's strategy" }, {
    of: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    against: proposed({ record: Goal }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    found: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
