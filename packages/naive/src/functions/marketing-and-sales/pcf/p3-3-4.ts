// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_3, E3_3_4, E3_3_4_6 } from "./handles.ts";
import { E13_7_3, E13_8_6 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ChangeTemplate, CommunicationTemplate, DecisionTemplate, GoalTemplate, IdeaTemplate, KnowledgeTemplate, PerformanceTemplate, PlanTemplate, ProgramTemplate, ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../records/types/publish-terms.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PromotionPerformanceComputation = owed("promotion-performance", "computation", "a computation with no module yet");
const PublishGateControl = owed("publish-gate", "control", "a rule the function views name, with no module yet", "publish gate");
const PromotionPerformance = owed("promotion-performance", "record-type", "a derived record type with no module yet");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const CampaignDailyReviewDue = owed("campaign-daily-review-due", "trigger", "a schedule with no module yet", "the daily review falls due while a campaign is open");
const CampaignNamedInPlan = owed("campaign-named-in-plan", "trigger", "an event with no module yet", "the marketing plan names a campaign");
const MissionCommunicationRequested = owed("mission-communication-requested", "trigger", "a request with no module yet", "Strategy asks to communicate the mission");
const StrategyBriefCommunicationRequested = owed("strategy-brief-communication-requested", "trigger", "a request with no module yet", "Strategy asks to communicate the strategy brief");

// APQC PCF 8.0, element 20010, name: "Develop and manage promotional activities"
// APQC PCF 8.0, element 20010, definition: "Conceptualizing, testing, and executing product/service/brand promotions. Once a promotion has launched, this process continues as the organization tweaks parts of the promotion or chooses to use ideas or lessons learned during the promotion in future activities. The promotion's performance according to organizational measures is also evaluated in this process. Determine early on whether you need third party help with promotion. Purchase lists, consult with social media experts, hire seasonal staff, or pay for additional research."
// Ours, printed from the slots below, name: "Develop and manage the program for promoting the business's offer"
// Ours, printed from the slots below, definition: "Develop and manage the program for promoting the business's offer, so that the separate work on promoting the business's offer adds up to one lasting benefit. The benefit it serves is stated by the marketing plan record and the goal record. The work it holds together is stated by the campaign record. Who takes part is stated by the channel record. The rules it runs by are stated by the publication policy record. The money it may use is stated by the campaign record and the budget record. Whether the benefit comes is seen from promotion performance, which activity 3.3.4.6 computes. It is changed or ended only by the decision rights record. It starts when the marketing plan names a campaign, Strategy asks to communicate the mission, Strategy asks to communicate the strategy brief or the daily review falls due while a campaign is open. It reads the marketing plan, price list, segment, channel, marketing brand, publish terms, interaction, opportunity, goal and budget records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign and marketing message records. It computes promotion performance."
export const e3_3_4: Element = {
  id: "3.3.4", level: 3, parent: E3_3,
  pcf_id: 20010,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("develop and manage", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Campaign, words: "promoting the business's offer" }, {
    benefit: proposed([{ record: MarketingPlan }, { record: Goal }], TEMPLATE_DRAFT),
    work: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    members: proposed({ record: Channel }, TEMPLATE_DRAFT),
    rules: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Campaign }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Campaign, type: "stored", place: "inside" },
    { record: MarketingMessage, type: "stored", place: "inside" },
    { record: PromotionPerformance, type: "computed", place: "inside", by: PromotionPerformanceComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: MarketingPlan, place: "inside" },
    { record: PriceList, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Channel, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PublishTerms, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublishGateControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CampaignNamedInPlan },
    { kind: "request", ref: MissionCommunicationRequested },
    { kind: "request", ref: StrategyBriefCommunicationRequested },
    { kind: "schedule", ref: CampaignDailyReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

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

// APQC PCF 8.0, element 10159, name: "Develop marketing messages"
// APQC PCF 8.0, element 10159, definition: "Developing the central messages for a segment of its customers. Craft concise statements that position the value proposition of individual products/services around the pressing concerns in the market, thereby showing how the organization's offerings are the right fit for the customers."
// Ours, printed from the slots below, name: "Write the communication about a promoted product"
// Ours, printed from the slots below, definition: "Write the communication about a promoted product, so that the people a promoted product matters to know what they need to know, in time to use it. Whom it is for is stated by the marketing message record and the segment record. What it says is stated by the marketing message record. In whose name it is sent is stated by the marketing brand record. Where and when it reaches them is stated by the campaign record and the channel record. What it changed is seen from promotion performance, which activity 3.3.4.6 computes. It goes out only once approved by the publication policy record. It starts when the campaign record is written. It reads the campaign, segment, marketing brand and publish terms records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the marketing message record."
export const e3_3_4_2: Element = {
  id: "3.3.4.2", level: 4, parent: E3_3_4,
  pcf_id: 10159,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: MarketingMessage, words: "a promoted product" }, {
    audience: proposed([{ record: MarketingMessage }, { record: Segment }], TEMPLATE_DRAFT),
    message: proposed({ record: MarketingMessage }, TEMPLATE_DRAFT),
    sender: proposed({ record: MarketingBrand }, TEMPLATE_DRAFT),
    channel: proposed([{ record: Campaign }, { record: Channel }], TEMPLATE_DRAFT),
    effect: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketingMessage, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Segment, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: PublishTerms, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10160, name: "Define target audience"
// APQC PCF 8.0, element 10160, definition: "Determining the appropriate audience to direct marketing efforts at. Identify the particular group of customers to target. Discover the appropriate customer groups at a micro-level. Use techniques such as segmentation analysis, whereby the entire population is sliced according to certain demographic or behavioral attributes."
// Ours, printed from the slots below, name: "Make the decision about whom a promotion is for"
// Ours, printed from the slots below, definition: "Make the decision about whom a promotion is for, so that the choice about whom a promotion is for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the campaign record. What could be chosen is stated by the segment record. The options are judged by the campaign record and the goal record. What is known about each option is stated by the segment record and the market study record. Who may decide is stated by the decision rights record. What follows from it is stated by the campaign record. It starts when the marketing plan names a campaign, Strategy asks to communicate the mission, Strategy asks to communicate the strategy brief or the daily review falls due while a campaign is open. It reads the campaign and segment records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_3: Element = {
  id: "3.3.4.3", level: 4, parent: E3_3_4,
  pcf_id: 10160,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Campaign, words: "whom a promotion is for" }, {
    question: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    options: proposed({ record: Segment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Campaign }, { record: Goal }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Segment }, { record: MarketStudy }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Campaign }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to target", DEFINITION_CUE, 0.82, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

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

// APQC PCF 8.0, element 10169, name: "Execute promotional activities"
// APQC PCF 8.0, element 10169, definition: "Executing promotional programs in the market for reaching out to the desired customer segments. Implement the promotional schemes and campaigns. Create collaterals for the dissemination of information about the product, product line, brand, or company to the target audiences in an effective manner. Leverage relationships with distributors, vendors, and retailers. Consider enlisting professional services such as design, PR, and advertising firms."
// Ours, printed from the slots below, name: "Run the project for a planned promotion"
// Ours, printed from the slots below, definition: "Run the project for a planned promotion, so that a planned promotion is finished once, on time, for what was agreed. What it makes is stated by the campaign record. What is in it and out of it is stated by the campaign record. When it starts and ends is stated by the campaign record. The money and hours it may use are stated by the campaign record. Who works on it is stated by nothing, because a campaign names its channels and not who works on it. What could stop it is stated by nothing, because no record says what could stop a promotion once it is running. The result is accepted only by the decision rights record. It starts when the marketing message record is written. It reads the campaign, channel and marketing message records. It is held to the publication policy, decision rights and publish gate records. The founder performs it. It writes the campaign record."
export const e3_3_4_5: Element = {
  id: "3.3.4.5", level: 4, parent: E3_3_4,
  pcf_id: 10169,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Campaign, words: "a planned promotion" }, {
    result: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    scope: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    dates: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    cost: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    people: proposed({ none: "a campaign names its channels and not who works on it" }, TEMPLATE_DRAFT),
    risks: proposed({ none: "no record says what could stop a promotion once it is running" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Channel, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_3_4 },
    { ref: DecisionRights, source: E3_3_4 },
    { ref: PublishGateControl, source: E3_3_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10170, name: "Evaluate promotional performance metrics"
// APQC PCF 8.0, element 10170, definition: "Evaluating the success of promotional programs through metrics that track the impact of these activities. Examine the performance of promotional activities. Measure the success of these programs through metrics representative of customer uptake, market penetration, sustenance of impact created, revenue growth through offerings marketed, etc. Measure through primary data collection. Analyze through various statistical techniques to generate insights."
// Ours, printed from the slots below, name: "Evaluate the performance of each promotion"
// Ours, printed from the slots below, definition: "Evaluate the performance of each promotion, so that where each promotion falls short is seen while there is still time to act. What was expected is stated by the goal record. What happened is stated by the campaign record, the interaction record and the opportunity record. How far apart the two are is promotion performance, which activity 3.3.4.6 computes. Why they differ is stated by nothing, because no record says why a promotion did better or worse than hoped. What is done about it is stated by the campaign record. It starts when the campaign record is written. It reads the campaign, interaction, opportunity and goal records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It computes promotion performance."
export const e3_3_4_6: Element = {
  id: "3.3.4.6", level: 4, parent: E3_3_4,
  pcf_id: 10170,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Campaign, words: "each promotion" }, {
    expected: proposed({ record: Goal }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Campaign }, { record: Interaction }, { record: Opportunity }], TEMPLATE_DRAFT),
    gap: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    causes: proposed({ none: "no record says why a promotion did better or worse than hoped" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Campaign }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PromotionPerformance, type: "computed", place: "inside", by: PromotionPerformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: Interaction, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10171, name: "Refine promotional performance metrics"
// APQC PCF 8.0, element 10171, definition: "Fine-tuning promotional activities by employing the insights gleaned from the quantitative, as well as any qualitative, performance evaluations. Change certain attributes of the schemes, campaigns, and programs deployed in order to increase the impact generated, in terms of measures already agreed upon such as customer uptake, market penetration, sustenance of impact created, and revenue growth through offerings marketed."
// Ours, printed from the slots below, name: "Make each change to a promotion that is running"
// Ours, printed from the slots below, definition: "Make each change to a promotion that is running, so that a promotion that is running is altered on purpose, and what depended on the old way still works. What is altered is stated by the campaign record. Why it is made is stated by promotion performance, which activity 3.3.4.6 computes. Whom and what it touches is stated by the campaign record. What could go wrong is stated by nothing, because no record says what could go wrong when a running promotion changes. How it is undone is stated by nothing, because a campaign keeps no earlier version to go back to. It is approved only by the decision rights record. That it took hold is shown by promotion performance, which activity 3.3.4.6 computes. It starts when the promotion performance record is written. It reads the campaign and promotion performance records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_7: Element = {
  id: "3.3.4.7", level: 4, parent: E3_3_4,
  pcf_id: 10171,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: Campaign, words: "a promotion that is running" }, {
    from_to: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    reason: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    touches: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a running promotion changes" }, TEMPLATE_DRAFT),
    back: proposed({ none: "a campaign keeps no earlier version to go back to" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: PromotionPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("increase the impact generated", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10172, name: "Incorporate learning into future/planned consumer promotions"
// APQC PCF 8.0, element 10172, definition: "Incorporating the understanding developed by studying promotional activities as well as refining them. Include the best practices and value-enhancing attributes identified in Refine promotional activities [10171] into similarly planned schemes, programs, and campaigns. Adjust promotional activities to further increase the effectiveness of the overall promotional efforts."
// Ours, printed from the slots below, name: "Pass on the knowledge about past promotions"
// Ours, printed from the slots below, definition: "Pass on the knowledge about past promotions, so that what was learned about past promotions is used by those who were not there. What was learned is stated by promotion performance, which activity 3.3.4.6 computes. That it is so is shown by the campaign record. When it applies is stated by the campaign record. Who knows it is stated by nothing, because no record names who knows what a past promotion taught. Others find it through the campaign record. When it stops being true is stated by nothing, because no record says when a lesson from an old promotion stops holding. It starts when the promotion performance record is written. It reads the campaign and promotion performance records. It is held to the publication policy, decision rights and publish gate records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_3_4_8: Element = {
  id: "3.3.4.8", level: 4, parent: E3_3_4,
  pcf_id: 10172,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.68), content: proposed("pass on", TEMPLATE_DRAFT) },
  object: proposed(objectOf(KnowledgeTemplate, { of: E3_3_4_6, words: "past promotions" }, {
    learned: proposed({ computed: PromotionPerformanceComputation, from: E3_3_4_6 }, TEMPLATE_DRAFT),
    shown_by: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    applies: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    holder: proposed({ none: "no record names who knows what a past promotion taught" }, TEMPLATE_DRAFT),
    reached: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    stale_when: proposed({ none: "no record says when a lesson from an old promotion stops holding" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: PromotionPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to further increase the effectiveness of the overall promotional efforts", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
