// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_2, E3_2_2_4, E3_2_5_2, E3_2_6, E3_2_6_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { IdeaTemplate, PolicyTemplate, ScheduleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { LintFinding } from "../../../records/types/lint-finding.record.ts";
import { MarketingBrand } from "../../../records/types/marketing-brand.record.ts";
import { MarketingMessage } from "../../../records/types/marketing-message.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { PublishTerms } from "../../../records/types/publish-terms.record.ts";
import { StrategyBrief } from "../../../records/types/strategy-brief.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BrandPerformanceComputation = owed("brand-performance", "computation", "a computation with no module yet");
const ChannelPerformanceComputation = owed("channel-performance", "computation", "a computation with no module yet");
const ConsentControl = owed("consent", "control", "a rule the function views name, with no module yet", "consent");
const CommunicationCalendarDocument = owed("communication-calendar", "document-kind", "a document kind with no module yet", "communication calendar");
const CommunicationStrategyDocument = owed("communication-strategy", "document-kind", "a document kind with no module yet", "communication strategy");
const InternalCommunicationRequest = owed("internal-communication", "request", "a request kind with no module yet", "internal communication");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingPlanApproved = owed("marketing-plan-approved", "trigger", "an event with no module yet", "the period's marketing plan is approved");
const MissionCommunicationRequested = owed("mission-communication-requested", "trigger", "a request with no module yet", "Strategy asks to communicate the mission");
const StrategyBriefCommunicationRequested = owed("strategy-brief-communication-requested", "trigger", "a request with no module yet", "Strategy asks to communicate the strategy brief");
const VisionCommunicationRequested = owed("vision-communication-requested", "trigger", "a request with no module yet", "Strategy asks to communicate the vision");

// APQC PCF 8.0, element 16848, name: "Develop marketing communication strategy"
// APQC PCF 8.0, element 16848, definition: "Establishing marketing communications that deliver promotional messages, in a coordinated way, through multiple marketing channels, such as print, radio, television, direct mail, online or mobile advertising, email, social media or personal selling."
// Ours, printed from the slots below, name: "Develop the strategy for speaking to customers and the public"
// Ours, printed from the slots below, definition: "Develop the strategy for speaking to customers and the public, so that the separate choices about speaking to customers and the public pull the same way. The goal it serves is stated by the mission record, the vision record and the strategy brief record. What stands in the way is stated by nothing, because no record says what keeps the business's messages from being heard. The approach chosen is stated by the communication strategy record. What it chooses not to do is stated by the channel record. Why it should work is stated by the channel record and the marketing plan record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, marketing plan, campaign, marketing brand, marketing message, mission, vision and strategy brief records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the channel and publish terms records. It raises an internal communication request. It compiles communication strategy and communication calendar."
export const e3_2_6: Element = {
  id: "3.2.6", level: 3, parent: E3_2,
  pcf_id: 16848,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: CommunicationStrategyDocument, words: "speaking to customers and the public" }, {
    end: proposed([{ record: Mission }, { record: Vision }, { record: StrategyBrief }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what keeps the business's messages from being heard" }, TEMPLATE_DRAFT),
    approach: proposed({ record: CommunicationStrategyDocument }, TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Channel }, { record: MarketingPlan }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
    { record: CommunicationCalendarDocument, type: "compiled", place: "inside" },
    { record: Channel, type: "stored", place: "inside" },
    { record: PublishTerms, type: "stored", place: "inside" },
    { record: InternalCommunicationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: MarketingPlan, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: MarketingMessage, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StrategyBrief, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: ConsentControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MarketingPlanApproved },
    { kind: "request", ref: VisionCommunicationRequested },
    { kind: "request", ref: MissionCommunicationRequested },
    { kind: "request", ref: StrategyBriefCommunicationRequested },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16849, name: "Develop customer communication calendar"
// APQC PCF 8.0, element 16849, definition: "Timing and scheduling the delivery of marketing messages to maximize their impact on customer purchasing behavior. Integrate individual messages to larger marketing campaigns and to seasonal purchasing patterns."
// Ours, printed from the slots below, name: "Draw up the schedule for customer communication"
// Ours, printed from the slots below, definition: "Draw up the schedule for customer communication, so that everyone and everything customer communication needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the communication calendar record. When each item starts and ends is stated by the campaign record. Who and what each item needs is stated by the campaign record. What must come before what is stated by nothing, because no record says which message must go out before which. What gives way when two collide is stated by nothing, because no record says which message gives way when two fall together. An item is moved only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the campaign and marketing plan records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It compiles communication calendar."
export const e3_2_6_1: Element = {
  id: "3.2.6.1", level: 4, parent: E3_2_6,
  pcf_id: 16849,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.65), content: proposed("draw up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: CommunicationCalendarDocument, words: "customer communication" }, {
    items: proposed({ record: CommunicationCalendarDocument }, TEMPLATE_DRAFT),
    times: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    uses: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which message must go out before which" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says which message gives way when two fall together" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CommunicationCalendarDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Campaign, place: "inside" },
    { record: MarketingPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to maximize their impact on customer purchasing behavior", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16850, name: "Define public relations (PR) strategy"
// APQC PCF 8.0, element 16850, definition: "Deciding how to promote and maintain a favorable public image of the company in the eyes of its employees, customers, investors, suppliers, politicians or the general public. This may involve various means but is frequently conducted through publicity, education, corporate social responsibility, charitable causes or civic engagements."
// Ours, printed from the slots below, name: "Define the strategy for the business's good name with the public"
// Ours, printed from the slots below, definition: "Define the strategy for the business's good name with the public, so that the separate choices about the business's good name with the public pull the same way. The goal it serves is stated by the mission record and the vision record. What stands in the way is stated by nothing, because no record says what harms the business's name today. The approach chosen is stated by the communication strategy record and the channel record. What it chooses not to do is stated by the channel record. Why it should work is stated by the marketing brand record and the strategy brief record. Whether it works is seen from brand performance, which activity 3.2.2.4 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, mission, vision, strategy brief, marketing brand and marketing message records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the channel record. It compiles communication strategy."
export const e3_2_6_2: Element = {
  id: "3.2.6.2", level: 4, parent: E3_2_6,
  pcf_id: 16850,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "the business's good name with the public" }, {
    end: proposed([{ record: Mission }, { record: Vision }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what harms the business's name today" }, TEMPLATE_DRAFT),
    approach: proposed([{ record: CommunicationStrategyDocument }, { record: Channel }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: MarketingBrand }, { record: StrategyBrief }], TEMPLATE_DRAFT),
    progress: proposed({ computed: BrandPerformanceComputation, from: E3_2_2_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StrategyBrief, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_2_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("how to promote and maintain a favorable public image of the company in the eyes of its employees , customers , investors , suppliers , politicians or the general public", DEFINITION_CUE, 0.92),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16851, name: "Define direct marketing strategy"
// APQC PCF 8.0, element 16851, definition: "Devising a master plan how to select potential customers or qualified clients for customized offers, and contact them on one-to-one basis through chat, phone, email or regular mail. The strategy would need to take into account that personalizing offers and contacting customers individually is an effective but resource-intensive marketing technique, and that ill-targeted offers risk at angering and alienating the contactees."
// Ours, printed from the slots below, name: "Define the strategy for offers sent straight to one customer"
// Ours, printed from the slots below, definition: "Define the strategy for offers sent straight to one customer, so that the separate choices about offers sent straight to one customer pull the same way. The goal it serves is stated by the marketing plan record. What stands in the way is stated by nothing, because no record says how many customers are put off by an offer that does not suit them. The approach chosen is stated by the communication strategy record and the channel record. What it chooses not to do is stated by nothing, because the communication strategy does not say which customers are left alone. Why it should work is stated by the channel record and the marketing message record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, marketing plan and marketing message records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the channel record. It compiles communication strategy."
export const e3_2_6_3: Element = {
  id: "3.2.6.3", level: 4, parent: E3_2_6,
  pcf_id: 16851,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "offers sent straight to one customer" }, {
    end: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says how many customers are put off by an offer that does not suit them" }, TEMPLATE_DRAFT),
    approach: proposed([{ record: CommunicationStrategyDocument }, { record: Channel }], TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the communication strategy does not say which customers are left alone" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Channel }, { record: MarketingMessage }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: MarketingPlan, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_2_6 },
    { ref: ConsentControl, source: E3_2_6 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16852, name: "Define internal marketing communication strategy"
// APQC PCF 8.0, element 16852, definition: "Developing a program to promote the objectives, values, products and services of the company to its employees by treating them as potential customers, in order to extend company client base, increase employee engagement or to foster brand advocacy."
// Ours, printed from the slots below, name: "Define the strategy for winning staff over to the business's own products and aims"
// Ours, printed from the slots below, definition: "Define the strategy for winning staff over to the business's own products and aims, so that the separate choices about winning staff over to the business's own products and aims pull the same way. The goal it serves is stated by the mission record and the vision record. What stands in the way is stated by nothing, because no record says how well staff know the products and the aims today. The approach chosen is stated by an internal communication request that activity 3.2.6.4 raises. What it chooses not to do is stated by nothing, because the request to reach staff does not say what is left out. Why it should work is stated by the strategy brief record. Whether it works is seen from nothing, because no record counts whether staff buy or recommend the products. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the mission, vision, strategy brief and marketing message records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It raises an internal communication request."
export const e3_2_6_4: Element = {
  id: "3.2.6.4", level: 4, parent: E3_2_6,
  pcf_id: 16852,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: E3_2_6_4, words: "winning staff over to the business's own products and aims" }, {
    end: proposed([{ record: Mission }, { record: Vision }], TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says how well staff know the products and the aims today" }, TEMPLATE_DRAFT),
    approach: proposed({ request: InternalCommunicationRequest, raised_by: E3_2_6_4 }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the request to reach staff does not say what is left out" }, TEMPLATE_DRAFT),
    grounds: proposed({ record: StrategyBrief }, TEMPLATE_DRAFT),
    progress: proposed({ none: "no record counts whether staff buy or recommend the products" }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InternalCommunicationRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Vision, place: "inside" },
    { record: StrategyBrief, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16853, name: "Identify new media for marketing communication"
// APQC PCF 8.0, element 16853, definition: "Finding emerging media based on digital or other technologies that would enable the company to increase the speed and volume of marketing communications, to make communications more interactive and to customize promotional messages more easily to the target audience, thus rendering them more effective."
// Ours, printed from the slots below, name: "Find each idea for a new medium to reach customers through"
// Ours, printed from the slots below, definition: "Find each idea for a new medium to reach customers through, so that a good idea for a new medium to reach customers through is not lost, and a weak one is dropped early. The thing itself is stated by the channel record. Who had it is stated by nothing, because a channel record does not say who thought of it. The need it would meet is stated by the marketing plan record. What it could be worth is stated by nothing, because a channel has a cost and no estimate of what it could bring in. The cheapest way to find out is stated by the channel record. Whether it is taken up, kept or dropped is stated by the channel record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel and marketing plan records. It is held to the publication policy and consent records. The marketing and sales agent performs it. It writes the channel record."
export const e3_2_6_5: Element = {
  id: "3.2.6.5", level: 4, parent: E3_2_6,
  pcf_id: 16853,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Channel, words: "a new medium to reach customers through" }, {
    what: proposed({ record: Channel }, TEMPLATE_DRAFT),
    from: proposed({ none: "a channel record does not say who thought of it" }, TEMPLATE_DRAFT),
    need: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    worth: proposed({ none: "a channel has a cost and no estimate of what it could bring in" }, TEMPLATE_DRAFT),
    test: proposed({ record: Channel }, TEMPLATE_DRAFT),
    fate: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: MarketingPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16854, name: "Define new media communication strategy"
// APQC PCF 8.0, element 16854, definition: "Developing a marketing strategy that is maximally effective in a new or emerging media channel by capitalizing on its novel attributes and capabilities."
// Ours, printed from the slots below, name: "Define the strategy for speaking through new media"
// Ours, printed from the slots below, definition: "Define the strategy for speaking through new media, so that the separate choices about speaking through new media pull the same way. The goal it serves is stated by the marketing plan record. What stands in the way is stated by nothing, because no record says what makes a new medium hard to use well. The approach chosen is stated by the communication strategy record and the channel record. What it chooses not to do is stated by the channel record. Why it should work is stated by the channel record and the marketing brand record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, marketing brand and marketing message records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the channel record. It compiles communication strategy."
export const e3_2_6_6: Element = {
  id: "3.2.6.6", level: 4, parent: E3_2_6,
  pcf_id: 16854,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "speaking through new media" }, {
    end: proposed({ record: MarketingPlan }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what makes a new medium hard to use well" }, TEMPLATE_DRAFT),
    approach: proposed([{ record: CommunicationStrategyDocument }, { record: Channel }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: Channel }, { record: MarketingBrand }], TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: MarketingBrand, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_2_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 16855, name: "Define point of sale (POS) communication strategy"
// APQC PCF 8.0, element 16855, definition: "Establishing a framework for coordinated marketing to increase profitability and increase brand awareness at the point of sale. This may include promotional posters on product shelves or island displays, advertisements in shopping carts, stickers on the floor that lead consumers to the promoted product, multi-buy promotions, coupons on sales receipts, etc."
// Ours, printed from the slots below, name: "Define the strategy for promotion at the place where customers pay"
// Ours, printed from the slots below, definition: "Define the strategy for promotion at the place where customers pay, so that the separate choices about promotion at the place where customers pay pull the same way. The goal it serves is stated by the campaign record. What stands in the way is stated by nothing, because no record says what keeps a buyer at the shelf or checkout from noticing a product. The approach chosen is stated by the communication strategy record and the channel record. What it chooses not to do is stated by the channel record. Why it should work is stated by the channel record. Whether it works is seen from channel performance, which activity 3.2.5.2 computes. It is settled, and changed, only by the decision rights record. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the channel, campaign and marketing message records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the channel record. It compiles communication strategy."
export const e3_2_6_7: Element = {
  id: "3.2.6.7", level: 4, parent: E3_2_6,
  pcf_id: 16855,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Channel, words: "promotion at the place where customers pay" }, {
    end: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    obstacle: proposed({ none: "no record says what keeps a buyer at the shelf or checkout from noticing a product" }, TEMPLATE_DRAFT),
    approach: proposed([{ record: CommunicationStrategyDocument }, { record: Channel }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Channel }, TEMPLATE_DRAFT),
    grounds: proposed({ record: Channel }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: CommunicationStrategyDocument, type: "compiled", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Campaign, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_2_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18627, name: "Define communication guidelines and mechanisms"
// APQC PCF 8.0, element 18627, definition: "Establishing standardized procedures for effective communication that maximizes ROI, promotes brand awareness and respects customers. In its simplest form, it includes a message (what is to be said), a target (to whom the message is reaching) and a medium or a channel (where the message is to be said)."
// Ours, printed from the slots below, name: "Set the policy on public messages from the business"
// Ours, printed from the slots below, definition: "Set the policy on public messages from the business, so that every case of public messages from the business is decided the same way, without asking each time. The rules are stated by the publish terms record and the publication policy record. Whom and what they bind is stated by the publication policy record. The figures it fixes are stated by nothing, because neither the publishing rules nor the list of flagged names fixes a figure. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the lint finding record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because neither the publishing rules nor the list of flagged names has a date for its next reading. It starts when the period's marketing plan is approved, Strategy asks to communicate the vision, Strategy asks to communicate the mission or Strategy asks to communicate the strategy brief. It reads the marketing brand and marketing message records. It is held to the publication policy record. The marketing and sales agent performs it. It writes the publish terms record."
export const e3_2_6_8: Element = {
  id: "3.2.6.8", level: 4, parent: E3_2_6,
  pcf_id: 18627,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: PublishTerms, words: "public messages from the business" }, {
    rules: proposed([{ record: PublishTerms }, { record: PublicationPolicy }], TEMPLATE_DRAFT),
    binds: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    limits: proposed({ none: "neither the publishing rules nor the list of flagged names fixes a figure" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: LintFinding }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "neither the publishing rules nor the list of flagged names has a date for its next reading" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PublishTerms, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MarketingBrand, place: "inside" },
    { record: MarketingMessage, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_2_6 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
