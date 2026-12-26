import { E3_4_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate, StrategyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { CustomerAccount } from "../../../../../records/types/customer-account.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

// APQC PCF 8.0, element 11465, name: "Develop customer trade strategy and customer objectives/targets"
// APQC PCF 8.0, element 11465, definition: "Implementing category management strategies for customers through the use of consumer insights and understanding of customer specifics. Develop consumer and channel insights. Establish long term strategies, objectives and targets across the brand."
// Ours, printed from the slots below, name: "Develop the strategy for selling through each reseller"
// Ours, printed from the slots below, definition: "Develop the strategy for selling through each reseller, so that the separate choices about selling through each reseller pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by nothing, because no record says what stands in the way of selling more through a reseller. The approach chosen is stated by the customer account record. What it chooses not to do is stated by nothing, because no record says what the business will not do for a reseller. Why it should work is stated by the segment record. Whether it works is seen from the sales order record. It is settled, and changed, only by the decision rights record. Its other object is each goal for sales through each reseller, so that everyone working on sales through each reseller can tell what is meant to become true, and whether it has. What is true once it is met is stated by the customer account record. The figure that shows it is stated by the customer account record. The date it is meant for is stated by the customer account record. Who answers for it is stated by nothing, because no record names who answers for one reseller's targets. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when a partner channel is selected or a major customer is named. It reads the customer account, segment, channel and product records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the customer account record."
export const e3_4_2_4: Element = {
  id: "3.4.2.4", level: 4, parent: E3_4_2,
  pcf_id: 11465,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CustomerAccount, words: "selling through each reseller" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what stands in the way of selling more through a reseller" }, TEMPLATE_DRAFT),
    approach: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    grounds: proposed({ record: Segment }, TEMPLATE_DRAFT),
    progress: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(GoalTemplate, { of: CustomerAccount, words: "sales through each reseller" }, {
      true_when: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
      measure: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
      due: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
      owner: proposed({ none: "no record names who answers for one reseller's targets" }, TEMPLATE_DRAFT),
      serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: [{ record: CustomerAccount, type: "stored", place: "inside" }],
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
