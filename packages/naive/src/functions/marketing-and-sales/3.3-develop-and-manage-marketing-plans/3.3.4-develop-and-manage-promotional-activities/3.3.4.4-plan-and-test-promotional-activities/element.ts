import { E3_3_4, E3_3_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MarketingAndSalesAgent, PromotionPerformanceComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MarketingMessage } from "../../../../../records/types/marketing-message.record.ts";

// APQC PCF 8.0, element 10168, name: "Plan and test promotional activities"
// APQC PCF 8.0, element 10168, definition: "Developing a scheme for executing the promotional programs and campaigns, and testing these on sample audiences. Create a program plan, and carry out trials for promotional activities. Develop a scheme for how, when, where, and by whom the promotional schemes and campaigns will be deployed. Design incentives that convince or tempt the consumer to take up the organization's offerings. Conduct focus groups and pilot programs that reach out to a smaller number of people from among the target audiences to validate effectiveness."
// Ours, printed from the slots below, name: "Draw up and test the plan for a promotion"
// Ours, printed from the slots below, definition: "Draw up and test the plan for a promotion, so that those who work on a promotion reach one result by a date, and each knows their part. The result it is meant to reach is stated by the campaign record. The work that gets there is stated by the campaign record and the marketing message record. Who does each part is stated by nothing, because a campaign names its channels and not who does each part. By when each part is done is stated by the campaign record. The money and hours it may use are stated by the campaign record and the budget record. What it takes for granted is stated by nothing, because a campaign does not say what it takes for granted. Whether it is on course is seen from promotion performance, which activity 3.3.4.6 computes. It is approved only by the decision rights record. It starts when the marketing message record is written. It reads the campaign, channel, budget and marketing message records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_4: Element = {
  id: "3.3.4.4", level: 4, parent: E3_3_4,
  pcf_id: 10168,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("draw up and test", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: Campaign, words: "a promotion" }, {
    result: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    work: proposed([{ record: Campaign }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    who: proposed({ none: "a campaign names its channels and not who does each part" }, TEMPLATE_DRAFT),
    dates: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Campaign }, { record: Budget }], TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a campaign does not say what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Budget, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("among the target audiences to validate effectiveness", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
