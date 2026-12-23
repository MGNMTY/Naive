// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E3, E3_2_5_2, E3_3_4_6 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { PlanTemplate } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ChannelPerformanceComputation = owed("channel-performance", "computation", "a computation with no module yet");
const PromotionPerformanceComputation = owed("promotion-performance", "computation", "a computation with no module yet");

// APQC PCF 8.0, element 20008, name: "Develop and manage marketing plans"
// APQC PCF 8.0, element 20008, definition: "Creating specific plans to market offerings to customers. This process group includes processes for making budgets, identifying and developing media, pricing products and services, managing packaging, managing marketing content and promotional activities, tracking and responding to customer insight and monitoring measures established within \"develop marketing strategy\". Additionally, in this process group, organizations take action on plans made in earlier processes. Here, marketing and customers are managed and measured along with any supporting materials. Suggested KPIs"
// Ours, printed from the slots below, name: "Develop and manage the plan for marketing the business's offer"
// Ours, printed from the slots below, definition: "Develop and manage the plan for marketing the business's offer, so that those who work on marketing the business's offer reach one result by a date, and each knows their part. The result it is meant to reach is stated by the marketing plan record. The work that gets there is stated by the marketing plan record and the campaign record. Who does each part is stated by the marketing plan record. By when each part is done is stated by the marketing plan record and the campaign record. The money and hours it may use are stated by the marketing plan record. What it takes for granted is stated by the marketing plan record. Whether it is on course is seen from channel performance, which activity 3.2.5.2 computes and promotion performance, which activity 3.3.4.6 computes. It is approved only by the decision rights record. It starts when a goal changes, a period starts, the marketing plan's objectives are approved, Finance opens a budget period, the pricing strategy decision is taken, pricing performance crosses a line, the marketing plan names a campaign, Strategy asks to communicate the mission, Strategy asks to communicate the strategy brief, the daily review falls due while a campaign is open, a period ends, an order changes state, a customer relationship changes state, feedback arrives, a post arrives, a period's site data arrives, a product is added, a test says the packaging fails, feedback says the packaging fails, a product is ready to launch, an offer is ready to launch, a segment becomes primary, a product changes or a sitemap page has an element with no approved words. It reads the channel performance, opportunity, goal, budget, relationship, money summary, sales order, customer journey, validation feedback, site presence, service offer, validation pricing, support case, segment, channel, validation problem, competitor, product market fit, sales forecast, product, marketing sitemap, marketing brand and publish terms records. It is held to the pricing strategy, customer management measures, consent, decision rights, venture phase, publication policy and publish gate records. The marketing and sales agent performs it. It writes the campaign, customer account, interaction, price list, marketing plan, marketing content, marketing message and public assets records. It records the packaging strategy decision. It raises a marketing budget line request, a regulatory approval request, a request to fix or feature and a packaging on product request. It computes marketing costs, marketing roi, pricing performance, competitive pricing review, promotion performance, customer measures and customer insight. It compiles price change notice, go-to-market plan and site reading copy."
export const e3_3: Element = {
  id: "3.3", level: 2, parent: E3,
  pcf_id: 20008,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: MarketingPlan, words: "marketing the business's offer" }, {
    result: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    work: proposed([{ record: MarketingPlan }, { record: Campaign }], TEMPLATE_DRAFT),
    who: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    dates: proposed([{ record: MarketingPlan }, { record: Campaign }], TEMPLATE_DRAFT),
    cost: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    progress: proposed([{ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, { computed: PromotionPerformanceComputation, from: E3_3_4_6 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
