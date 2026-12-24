import { E3_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate, IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";

// APQC PCF 8.0, element 10167, name: "Define promotional concepts and objectives"
// APQC PCF 8.0, element 10167, definition: "Outlining a conceptual framework for all promotional activity in order to create an overarching aspiration and ensure consistency. Create a plan for running promotional programs and designing the associated activities in order to increase visibility or sales. Determine how the organization quantifies what it wishes to achieve from these activities, what sort of messages the organization comfortable publicizing, what channels the organization wishes to employ, etc."
// Ours, printed from the slots below, name: "Define each idea for a promotion"
// Ours, printed from the slots below, definition: "Define each idea for a promotion, so that a good idea for a promotion is not lost, and a weak one is dropped early. The thing itself is stated by the campaign record. Who had it is stated by nothing, because a campaign does not say who thought of it. The need it would meet is stated by the marketing plan record. What it could be worth is stated by nothing, because no record says what a promotion is expected to bring in before it runs. The cheapest way to find out is stated by nothing, because no record says how a promotion could be tried out cheaply first. Whether it is taken up, kept or dropped is stated by the campaign record. Its other object is each goal for a promotion, so that everyone working on a promotion can tell what is meant to become true, and whether it has. What is true once it is met is stated by the goal record. The figure that shows it is stated by the goal record. The date it is meant for is stated by the campaign record. Who answers for it is stated by the goal record. The larger goal it serves is stated by the marketing plan record. It is set, and changed, only by the decision rights record. It starts when the marketing plan names a campaign, Strategy asks to communicate the mission, Strategy asks to communicate the strategy brief or the daily review falls due while a campaign is open. It reads the marketing plan, goal, price list and campaign records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_1: Element = {
  id: "3.3.4.1", level: 4, parent: E3_3_4,
  pcf_id: 10167,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(IdeaTemplate, { of: Campaign, words: "a promotion" }, {
    what: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    from: proposed({ none: "a campaign does not say who thought of it" }, TEMPLATE_DRAFT),
    need: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    worth: proposed({ none: "no record says what a promotion is expected to bring in before it runs" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a promotion could be tried out cheaply first" }, TEMPLATE_DRAFT),
    fate: proposed({ record: Campaign }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(GoalTemplate, { of: Campaign, words: "a promotion" }, {
      true_when: proposed({ record: Goal }, TEMPLATE_DRAFT),
      measure: proposed({ record: Goal }, TEMPLATE_DRAFT),
      due: proposed({ record: Campaign }, TEMPLATE_DRAFT),
      owner: proposed({ record: Goal }, TEMPLATE_DRAFT),
      serves: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Campaign, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("increase visibility", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
