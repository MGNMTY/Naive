// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_4, E3_4_2, E3_5_5_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AgreementTemplate, BudgetTemplate, CommunicationTemplate, DecisionTemplate, GoalTemplate, IdeaTemplate, PlanTemplate, ProcessTemplate, ProgramTemplate, RelationshipTemplate, ScheduleTemplate, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Channel } from "../../../records/types/channel.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { SalesOrder } from "../../../records/types/sales-order.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PartnerResultsComputation = owed("partner-results", "computation", "a computation with no module yet");
const AllianceProgramDecision = owed("alliance-program", "decision", "a decision kind with no module yet", "alliance program");
const SalesResourceAllocationDecision = owed("sales-resource-allocation", "decision", "a decision kind with no module yet", "sales resource allocation");
const TradeCalendarDocument = owed("trade-calendar", "document-kind", "a document kind with no module yet", "trade calendar");
const CustomerAccount = owed("customer-account", "record-type", "the function views name it; its schema is not built");
const PartnerAgreement = owed("partner-agreement", "record-type", "the function views name it; its schema is not built");
const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MajorCustomerNamed = owed("major-customer-named", "trigger", "an event with no module yet", "a major customer is named");
const PartnerChannelSelected = owed("partner-channel-selected", "trigger", "an event with no module yet", "a partner channel is selected");

// APQC PCF 8.0, element 10130, name: "Develop sales partner/alliance relationships"
// APQC PCF 8.0, element 10130, definition: "Cultivating an alliance of partners by identifying, analyzing, negotiating, and managing partnerships with other economic agents."
// Ours, printed from the slots below, name: "Build the relationship with new sales partners and major resellers"
// Ours, printed from the slots below, definition: "Build the relationship with new sales partners and major resellers, so that new sales partners and major resellers and the business both keep getting what they stay for. The other side is stated by the relationship record and the customer account record. What the business gets from it is stated by the partner agreement record. What the business owes them is stated by the partner agreement record and the alliance program decision. Who speaks to them, and how often, is stated by the partner record. What has passed between them is stated by the interaction record. How it stands now is seen from the relationship record and the customer account record. It starts when a partner channel is selected or a major customer is named. It reads the channel, segment, relationship, product, competitor, obligation, risk and budget records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the partner agreement, relationship, customer account and campaign records. It records the alliance program decision. It compiles trade calendar."
export const e3_4_2: Element = {
  id: "3.4.2", level: 3, parent: E3_4,
  pcf_id: 10130,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Relationship, words: "new sales partners and major resellers" }, {
    party: proposed([{ record: Relationship }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    gives: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    owed: proposed([{ record: PartnerAgreement }, { decision: AllianceProgramDecision }], TEMPLATE_DRAFT),
    contact: proposed({ record: Partner }, TEMPLATE_DRAFT),
    history: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    health: proposed([{ record: Relationship }, { record: CustomerAccount }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PartnerAgreement, type: "stored", place: "inside" },
    { record: Relationship, type: "stored", place: "inside" },
    { record: CustomerAccount, type: "stored", place: "inside" },
    { record: Campaign, type: "stored", place: "inside" },
    { record: AllianceProgramDecision, type: "stored", place: "inside" },
    { record: TradeCalendarDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PartnerChannelSelected },
    { kind: "event", ref: MajorCustomerNamed },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10138, name: "Identify alliance opportunities"
// APQC PCF 8.0, element 10138, definition: "Identifying collaboration opportunities for selling, marketing, and distributing the organization's products/services. Determine any scope for partnering with other economic agents, with synergies for the marketing, sales, and/or distribution of the organization's products/services. Identify alliance opportunities that target customer segments who would be interested."
// Ours, printed from the slots below, name: "Find each idea for selling together with another company"
// Ours, printed from the slots below, definition: "Find each idea for selling together with another company, so that a good idea for selling together with another company is not lost, and a weak one is dropped early. The thing itself is stated by the relationship record. Who had it is stated by nothing, because no record says who thought of the partner. The need it would meet is stated by the segment record and the channel record. What it could be worth is stated by the segment record. The cheapest way to find out is stated by nothing, because no record says how a partnership is tried out before it is agreed. Whether it is taken up, kept or dropped is stated by the relationship record. It starts when a partner channel is selected or a major customer is named. It reads the channel, segment, product, competitor and relationship records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the relationship record."
export const e3_4_2_1: Element = {
  id: "3.4.2.1", level: 4, parent: E3_4_2,
  pcf_id: 10138,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Relationship, words: "selling together with another company" }, {
    what: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who thought of the partner" }, TEMPLATE_DRAFT),
    need: proposed([{ record: Segment }, { record: Channel }], TEMPLATE_DRAFT),
    worth: proposed({ record: Segment }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how a partnership is tried out before it is agreed" }, TEMPLATE_DRAFT),
    fate: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Product, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10139, name: "Design alliance programs and methods for selecting and managing relationships"
// APQC PCF 8.0, element 10139, definition: "Creating the frameworks needed to select alliance partners, and maintaining relationships with them. Create a framework for structured programs that can receive and support multiple alliances. Clearly outline the responsibilities and benefits of the alliance partners. Create frameworks for selecting the right alliance partners, and maintain a relationship with them. Create or repurpose teams of relationship managers and outline a methodology for selecting alliance partners."
// Ours, printed from the slots below, name: "Design the program for selling through partners"
// Ours, printed from the slots below, definition: "Design the program for selling through partners, so that the separate work on selling through partners adds up to one lasting benefit. The benefit it serves is stated by the alliance program decision. The work it holds together is stated by the alliance program decision. Who takes part is stated by the alliance program decision. The rules it runs by are stated by the alliance program decision. The money it may use is stated by nothing, because no record sets money aside for the partner program. Whether the benefit comes is seen from partner results, which activity 3.5.5.3 computes. It is changed or ended only by the decision rights record. Its other object is the process for choosing partners and working with them, so that choosing partners and working with them comes out the same way each time, whoever does the work. What starts it is stated by nothing, because no record says what starts the search for a partner. What it takes in is stated by the relationship record, the segment record and the channel record. The steps are stated by the alliance program decision. The rules it is held to are stated by the alliance program decision. What comes out is stated by the relationship record and the partner agreement record. Whether it goes right is seen from partner results, which activity 3.5.5.3 computes. Who answers for it is stated by the partner record. It starts when a partner channel is selected or a major customer is named. It reads the channel, segment and product records. It is held to the decision rights record. The founder performs it. It records the alliance program decision."
export const e3_4_2_2: Element = {
  id: "3.4.2.2", level: 4, parent: E3_4_2,
  pcf_id: 10139,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: AllianceProgramDecision, words: "selling through partners" }, {
    benefit: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    members: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    rules: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money aside for the partner program" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Relationship, words: "choosing partners and working with them" }, {
      start: proposed({ none: "no record says what starts the search for a partner" }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Relationship }, { record: Segment }, { record: Channel }], TEMPLATE_DRAFT),
      steps: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
      rules: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
      result: proposed([{ record: Relationship }, { record: PartnerAgreement }], TEMPLATE_DRAFT),
      watched: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Partner }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: AllianceProgramDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to select alliance partners", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10140, name: "Select alliances"
// APQC PCF 8.0, element 10140, definition: "Choosing alliance partners using the selected programs and methodology. Select the most feasible and profitable alliance partners, based on Design alliance programs and methods for selecting and managing relationships [10139] and through a careful scrutiny of the potential alliance."
// Ours, printed from the slots below, name: "Make the decision about which companies become sales partners"
// Ours, printed from the slots below, definition: "Make the decision about which companies become sales partners, so that the choice about which companies become sales partners is made once, by the one who may make it, for reasons that can be read later. The question is stated by the alliance program decision. What could be chosen is stated by the relationship record. The options are judged by the alliance program decision. What is known about each option is stated by the relationship record and the risk record. Who may decide is stated by the decision rights record. What follows from it is stated by the relationship record. It starts when the alliance program decision is taken. It reads the relationship, alliance program and risk records. It is held to the publication policy and decision rights records. The founder performs it. It writes the relationship record."
export const e3_4_2_3: Element = {
  id: "3.4.2.3", level: 4, parent: E3_4_2,
  pcf_id: 10140,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Relationship, words: "which companies become sales partners" }, {
    question: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    options: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    criteria: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Relationship }, { record: Risk }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: Relationship }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Relationship, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: AllianceProgramDecision, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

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
    gives_up: proposed({ none: "no record says what the business will not do for a reseller" }, TEMPLATE_DRAFT),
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
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 11521, name: "Define trade programs and funding options"
// APQC PCF 8.0, element 11521, definition: "Establishing business-to-business marketing campaigns and financial incentives for wholesalers, dealers, distributors and other intermediaries that the company uses to distribute its products or services."
// Ours, printed from the slots below, name: "Define the program for offers and rewards that win over resellers"
// Ours, printed from the slots below, definition: "Define the program for offers and rewards that win over resellers, so that the separate work on offers and rewards that win over resellers adds up to one lasting benefit. The benefit it serves is stated by the campaign record. The work it holds together is stated by the campaign record. Who takes part is stated by the campaign record and the customer account record. The rules it runs by are stated by the campaign record. The money it may use is stated by the campaign record and the budget record. Whether the benefit comes is seen from the campaign record. It is changed or ended only by the decision rights record. Its other object is the budget for offers and rewards to resellers, so that what is spent on offers and rewards to resellers is decided before it is spent. What the money is for is stated by the campaign record. How much is stated by the campaign record. The period it covers is stated by the campaign record. What has been spent is seen from nothing, because no record splits spending by reseller offer yet. What follows when it is overspent is stated by nothing, because no record says what follows when a reseller offer costs more than planned. It is approved, and changed, only by the decision rights record. It starts when the customer account record is written. It reads the budget, channel, product and customer account records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the campaign record."
export const e3_4_2_5: Element = {
  id: "3.4.2.5", level: 4, parent: E3_4_2,
  pcf_id: 11521,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Campaign, words: "offers and rewards that win over resellers" }, {
    benefit: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    work: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    members: proposed([{ record: Campaign }, { record: CustomerAccount }], TEMPLATE_DRAFT),
    rules: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Campaign }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(BudgetTemplate, { of: Campaign, words: "offers and rewards to resellers" }, {
      for: proposed({ record: Campaign }, TEMPLATE_DRAFT),
      amount: proposed({ record: Campaign }, TEMPLATE_DRAFT),
      period: proposed({ record: Campaign }, TEMPLATE_DRAFT),
      spent: proposed({ none: "no record splits spending by reseller offer yet" }, TEMPLATE_DRAFT),
      over: proposed({ none: "no record says what follows when a reseller offer costs more than planned" }, TEMPLATE_DRAFT),
      approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Campaign, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Budget, place: "inside" },
    { record: Channel, place: "inside" },
    { record: Product, place: "inside" },
    { record: CustomerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11466, name: "Conduct planning activities for major trade customers"
// APQC PCF 8.0, element 11466, definition: "Arranging meetings with trade partners to coordinate logistics, manage critical resources, resolve bottlenecks, and schedule urgent or time-sensitive matters."
// Ours, printed from the slots below, name: "Agree the plan for supply and promotion with each major reseller"
// Ours, printed from the slots below, definition: "Agree the plan for supply and promotion with each major reseller, so that those who work on supply and promotion with each major reseller reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer account record. The work that gets there is stated by the customer account record and the campaign record. Who does each part is stated by nothing, because no record says which side does each part of a reseller's plan. By when each part is done is stated by the customer account record and the campaign record. The money and hours it may use are stated by the campaign record. What it takes for granted is stated by nothing, because no record says what a reseller's plan takes for granted. Whether it is on course is seen from the sales order record. It is approved only by the decision rights record. It starts when the relationship record is written or the campaign record is written. It reads the customer account, relationship and campaign records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the customer account record."
export const e3_4_2_6: Element = {
  id: "3.4.2.6", level: 4, parent: E3_4_2,
  pcf_id: 11466,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("agree", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerAccount, words: "supply and promotion with each major reseller" }, {
    result: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    work: proposed([{ record: CustomerAccount }, { record: Campaign }], TEMPLATE_DRAFT),
    who: proposed({ none: "no record says which side does each part of a reseller's plan" }, TEMPLATE_DRAFT),
    dates: proposed([{ record: CustomerAccount }, { record: Campaign }], TEMPLATE_DRAFT),
    cost: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a reseller's plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Campaign, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to coordinate logistics", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10141, name: "Develop partner and alliance management strategies"
// APQC PCF 8.0, element 10141, definition: "Designing strategies for effectively managing, identifying, and countering any possible issues from the alliance partnerships formed. Create a strategic road map for managing the partnerships forged through Design alliance programs and methods for selecting and managing relationships [10139]. Determine where the alliance partnerships are headed, possible problems or pushback from the partners, how these issues might be countered, how these alliance partnerships would evolve in the future, any other business cases where these partnerships might be deployed, etc."
// Ours, printed from the slots below, name: "Develop the strategy for keeping sales partnerships working once they are formed"
// Ours, printed from the slots below, definition: "Develop the strategy for keeping sales partnerships working once they are formed, so that the separate choices about keeping sales partnerships working once they are formed pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the risk record. The approach chosen is stated by the alliance program decision. What it chooses not to do is stated by the alliance program decision. Why it should work is stated by the relationship record. Whether it works is seen from partner results, which activity 3.5.5.3 computes. It is settled, and changed, only by the decision rights record. It starts when the relationship record is written. It reads the relationship and risk records. It is held to the decision rights record. The founder performs it. It records the alliance program decision."
export const e3_4_2_7: Element = {
  id: "3.4.2.7", level: 4, parent: E3_4_2,
  pcf_id: 10141,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: AllianceProgramDecision, words: "keeping sales partnerships working once they are formed" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Risk }, TEMPLATE_DRAFT),
    approach: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ record: Relationship }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: AllianceProgramDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10142, name: "Establish partner and alliance management goals"
// APQC PCF 8.0, element 10142, definition: "Setting targets for organizational achievement. This includes what the organization aims to achieve from and how it wishes to manage both the individual partners and the alliance as a whole. Set immediate through long-term goals including revenue targets, market penetration, footfall numbers, and geographical coverage."
// Ours, printed from the slots below, name: "Set each goal for what each sales partner should bring in"
// Ours, printed from the slots below, definition: "Set each goal for what each sales partner should bring in, so that everyone working on what each sales partner should bring in can tell what is meant to become true, and whether it has. What is true once it is met is stated by the partner agreement record. The figure that shows it is stated by partner results, which activity 3.5.5.3 computes. The date it is meant for is stated by the partner agreement record. Who answers for it is stated by the partner record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the alliance program decision is taken or the relationship record is written. It reads the alliance program, relationship and segment records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the partner agreement record."
export const e3_4_2_8: Element = {
  id: "3.4.2.8", level: 4, parent: E3_4_2,
  pcf_id: 10142,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: PartnerAgreement, words: "what each sales partner should bring in" }, {
    true_when: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    measure: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    due: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    owner: proposed({ record: Partner }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PartnerAgreement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: AllianceProgramDecision, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Segment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18629, name: "Establish partner and alliance agreements"
// APQC PCF 8.0, element 18629, definition: "Setting up strategic alliances with key trade partners and ratifying partnership agreements."
// Ours, printed from the slots below, name: "Sign the agreement on selling together with a chosen partner"
// Ours, printed from the slots below, definition: "Sign the agreement on selling together with a chosen partner, so that each side knows what it promised about selling together with a chosen partner, and can hold the other to it. Who is bound is stated by the partner agreement record and the party record. What each side must do is stated by the partner agreement record. It binds the business only once signed by the decision rights record. When it starts and ends is stated by the partner agreement record. Whether it is kept is seen from partner results, which activity 3.5.5.3 computes and the obligation record. What follows when it is not kept is stated by the obligation record. It starts when the relationship record is written or the alliance program decision is taken. It reads the partner agreement, relationship, alliance program, obligation and risk records. It is held to the publication policy and decision rights records. The founder performs it. It writes the partner agreement record."
export const e3_4_2_9: Element = {
  id: "3.4.2.9", level: 4, parent: E3_4_2,
  pcf_id: 18629,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("sign", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AgreementTemplate, { of: PartnerAgreement, words: "selling together with a chosen partner" }, {
    parties: proposed([{ record: PartnerAgreement }, { record: Party }], TEMPLATE_DRAFT),
    promises: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    signed: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    term: proposed({ record: PartnerAgreement }, TEMPLATE_DRAFT),
    kept: proposed([{ computed: PartnerResultsComputation, from: E3_5_5_3 }, { record: Obligation }], TEMPLATE_DRAFT),
    broken: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PartnerAgreement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: PartnerAgreement, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: AllianceProgramDecision, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: PublicationPolicy, source: E3_4_2 },
    { ref: DecisionRights, source: E3_4_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11522, name: "Develop promotional and category management calendars (trade marketing calendars)"
// APQC PCF 8.0, element 11522, definition: "Combining scheduled promotional, category management and trade marketing events into unified timetables. Update the calendars. Register new events."
// Ours, printed from the slots below, name: "Build the schedule for promotions and events run with resellers"
// Ours, printed from the slots below, definition: "Build the schedule for promotions and events run with resellers, so that everyone and everything promotions and events run with resellers needs is there at the right time, and nothing is booked twice. What is scheduled is stated by the campaign record. When each item starts and ends is stated by the campaign record and the trade calendar record. Who and what each item needs is stated by the campaign record. What must come before what is stated by nothing, because no record says which promotion must come before another. What gives way when two collide is stated by nothing, because no record says what gives way when two promotions collide. An item is moved only by the decision rights record. It starts when the campaign record is written. It reads the campaign record. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It compiles trade calendar."
export const e3_4_2_10: Element = {
  id: "3.4.2.10", level: 4, parent: E3_4_2,
  pcf_id: 11522,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ScheduleTemplate, { of: Campaign, words: "promotions and events run with resellers" }, {
    items: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    times: proposed([{ record: Campaign }, { record: TradeCalendarDocument }], TEMPLATE_DRAFT),
    uses: proposed({ record: Campaign }, TEMPLATE_DRAFT),
    order: proposed({ none: "no record says which promotion must come before another" }, TEMPLATE_DRAFT),
    clash: proposed({ none: "no record says what gives way when two promotions collide" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TradeCalendarDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Campaign, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11523, name: "Create strategic and tactical sales plans by customer"
// APQC PCF 8.0, element 11523, definition: "Establishing long term customer sales plans to assess current sales and to determine future sales objectives, strategies for achieving the goals, and available resources."
// Ours, printed from the slots below, name: "Create the plan for sales to each customer over the coming years"
// Ours, printed from the slots below, definition: "Create the plan for sales to each customer over the coming years, so that those who work on sales to each customer over the coming years reach one result by a date, and each knows their part. The result it is meant to reach is stated by the customer account record. The work that gets there is stated by the customer account record. Who does each part is stated by the sales resource allocation decision. By when each part is done is stated by the customer account record. The money and hours it may use are stated by nothing, because no record says how much money and time one customer's sales plan may use. What it takes for granted is stated by nothing, because no record says what a customer's sales plan takes for granted. Whether it is on course is seen from the sales order record. It is approved only by the decision rights record. It starts when the relationship record is written. It reads the customer account, relationship and product records. It is held to the publication policy and decision rights records. The marketing and sales agent performs it. It writes the customer account record."
export const e3_4_2_11: Element = {
  id: "3.4.2.11", level: 4, parent: E3_4_2,
  pcf_id: 11523,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: CustomerAccount, words: "sales to each customer over the coming years" }, {
    result: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    work: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    who: proposed({ decision: SalesResourceAllocationDecision }, TEMPLATE_DRAFT),
    dates: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says how much money and time one customer's sales plan may use" }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "no record says what a customer's sales plan takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to assess current sales and to determine future sales objectives , strategies for achieving the goals , and available resources", DEFINITION_CUE, 0.94),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 11468, name: "Communicate planning information to customer teams"
// APQC PCF 8.0, element 11468, definition: "Sending invitations and distributing information about upcoming events to customer teams and other involved entities."
// Ours, printed from the slots below, name: "Send the communication about the shared sales and promotion plan"
// Ours, printed from the slots below, definition: "Send the communication about the shared sales and promotion plan, so that the people the shared sales and promotion plan matters to know what they need to know, in time to use it. Whom it is for is stated by the customer account record. What it says is stated by the customer account record and the trade calendar record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the publication policy record. What it changed is seen from the interaction record. It goes out only once approved by the publication policy record. It starts when the trade calendar record is written. It reads the customer account and trade calendar records. It is held to the publication policy record. The founder performs it. It writes the customer account record."
export const e3_4_2_12: Element = {
  id: "3.4.2.12", level: 4, parent: E3_4_2,
  pcf_id: 11468,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: CustomerAccount, words: "the shared sales and promotion plan" }, {
    audience: proposed({ record: CustomerAccount }, TEMPLATE_DRAFT),
    message: proposed([{ record: CustomerAccount }, { record: TradeCalendarDocument }], TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    effect: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerAccount, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerAccount, place: "inside" },
    { record: TradeCalendarDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
