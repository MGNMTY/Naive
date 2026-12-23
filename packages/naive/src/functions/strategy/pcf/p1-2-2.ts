// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2, E1_2_2, E1_2_2_1, E1_2_2_2, E1_3_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, DecisionTemplate, IdeaTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { IpAsset } from "../../../records/types/ip-asset.record.ts";
import { MarketAnalysis } from "../../../records/types/market-analysis.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ResearchSynthesis } from "../../../records/types/research-synthesis.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const VenturePhaseControl = owed("venture-phase", "control", "a rule the function views name, with no module yet", "venture phase");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BetReviewDue = owed("bet-review-due", "trigger", "a schedule with no module yet", "a bet review falls due");
const MissionAccepted = owed("mission-accepted", "trigger", "an event with no module yet", "the mission is accepted");

// APQC PCF 8.0, element 10038, name: "Define and evaluate strategic options to achieve the mission"
// APQC PCF 8.0, element 10038, definition: "Assessing sets of strategic decisions designed to drive the organization's long-term objectives. Identify various strategies concerning core functional areas. Appraise strategic options in light of auxiliary decision frameworks that ensure smooth functioning, the advancement of functional efficiencies, and vitality. Involve senior management executives, especially strategy and/or business unit personnel, with need-based consultative assistance from professional services providers."
// Ours, printed from the slots below, name: "Prepare the decision about which way to reach the mission"
// Ours, printed from the slots below, definition: "Prepare the decision about which way to reach the mission, so that the choice about which way to reach the mission is made once, by the one who may make it, for reasons that can be read later. The question is stated by the mission record. What could be chosen is stated by the value proposition record. The options are judged by the goal record and the constraints record. What is known about each option is stated by the swot record and the bet record. Who may decide is stated by the decision rights record. What follows from it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the mission, validation problem, stakeholder profile, constraints, goal, market analysis, industry anatomy, competitor, money summary, product, research synthesis, validation pricing and validation solution records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition, swot and bet records."
export const e1_2_2: Element = {
  id: "1.2.2", level: 3, parent: E1_2,
  pcf_id: 10038,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Mission, words: "which way to reach the mission" }, {
    question: proposed({ record: Mission }, TEMPLATE_DRAFT),
    options: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: Constraints }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Swot }, { record: Bet }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ValueProposition, type: "stored", place: "inside" },
    { record: Swot, type: "stored", place: "inside" },
    { record: Bet, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Goal, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: Product, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: VenturePhaseControl, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: MissionAccepted },
    { kind: "schedule", ref: BetReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to drive the organization 's long - term objectives", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E1_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 10047, name: "Define strategic options"
// APQC PCF 8.0, element 10047, definition: "Defining the various options available to achieve the goals highlighted in the mission statement. Delineate (in accordance with a predefined criteria) the various permutations of strategic decisions that would help the organization achieve the objectives outlined in Develop overall mission statement [10037]. Involve senior management and key strategy personnel, with timely help from professional services providers."
// Ours, printed from the slots below, name: "List each idea for reaching the mission"
// Ours, printed from the slots below, definition: "List each idea for reaching the mission, so that a good idea for reaching the mission is not lost, and a weak one is dropped early. The thing itself is stated by the value proposition record. Who had it is stated by nothing, because no record says who had an option. The need it would meet is stated by the validation problem record. What it could be worth is stated by the swot record and the bet record. The cheapest way to find out is stated by the bet record. Whether it is taken up, kept or dropped is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the mission, goal, validation problem, stakeholder profile, constraints, market analysis, product and validation solution records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_1: Element = {
  id: "1.2.2.1", level: 4, parent: E1_2_2,
  pcf_id: 10047,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("list", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Mission, words: "reaching the mission" }, {
    what: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who had an option" }, TEMPLATE_DRAFT),
    need: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
    worth: proposed([{ record: Swot }, { record: Bet }], TEMPLATE_DRAFT),
    test: proposed({ record: Bet }, TEMPLATE_DRAFT),
    fate: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: Product, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("achieve the goals highlighted in the mission statement", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18083, name: "Select partnerships and relationships to support the extended enterprise"
// APQC PCF 8.0, element 18083, definition: "Supporting the design, manufacture and distribution of product and services through the extended enterprise model. This is concerned with the strategic decisions on make vs buy, in house or out sourced. Senior Executives map out how they want to run their business. Make strategic choices as to whether to buy in components / sub-assemblies, run their own distribution fleet or contract out, own their dealerships or franchise out, etc. Strategize with partnerships. Collaborate design consideration at strategy level for automotive and procurement act within the Target Operating Model set at strategy level."
// Ours, printed from the slots below, name: "Prepare the decision about what the business does itself and what it leaves to partners"
// Ours, printed from the slots below, definition: "Prepare the decision about what the business does itself and what it leaves to partners, so that the choice about what the business does itself and what it leaves to partners is made once, by the one who may make it, for reasons that can be read later. The question is stated by the mission record. What could be chosen is stated by the value proposition record. The options are judged by the constraints record. What is known about each option is stated by the product record. Who may decide is stated by the decision rights record. What follows from it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the mission, constraints and product records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_1_1: Element = {
  id: "1.2.2.1.1", level: 5, parent: E1_2_2_1,
  pcf_id: 18083,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Partner, words: "what the business does itself and what it leaves to partners" }, {
    question: proposed({ record: Mission }, TEMPLATE_DRAFT),
    options: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Product }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Mission, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support the extended enterprise", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10048, name: "Assess and analyze impact of each option"
// APQC PCF 8.0, element 10048, definition: "Scoping and probing to study the impact of strategic options for fulfilling the organization's objectives. Estimate a measure of the impact effectuated by each set of strategic decisions, which comprise Define strategic options [10047]. Closely examine the consequences of each option."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to reach the mission"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to reach the mission, so that whether each way to reach the mission is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the goal record and the constraints record. The evidence is stated by the money summary record, the market analysis record, the industry anatomy record, the competitor record and the research synthesis record. What was found is stated by the swot record and the bet record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the value proposition record is written. It reads the value proposition, goal, constraints, money summary, market analysis, industry anatomy, competitor, research synthesis, validation pricing and validation solution records. It is held to the venture phase record. The strategy agent performs it. It writes the swot and bet records."
export const e1_2_2_2: Element = {
  id: "1.2.2.2", level: 4, parent: E1_2_2,
  pcf_id: 10048,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to reach the mission" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Constraints }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: MoneySummary }, { record: MarketAnalysis }, { record: IndustryAnatomy }, { record: Competitor }, { record: ResearchSynthesis }], TEMPLATE_DRAFT),
    found: proposed([{ record: Swot }, { record: Bet }], TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Swot, type: "stored", place: "inside" },
    { record: Bet, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
    { record: ValidationPricing, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to study the impact of strategic options for fulfilling the organization 's objectives", DEFINITION_CUE, 0.98),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 13289, name: "Identify implications for key operating model business elements that require change"
// APQC PCF 8.0, element 13289, definition: "Determine impacts of elements such as staffing, skills, training, new markets, technology, or policies within operating model which needs change."
// Ours, printed from the slots below, name: "Carry out the assessment of how the business would be staffed and run under each option"
// Ours, printed from the slots below, definition: "Carry out the assessment of how the business would be staffed and run under each option, so that whether how the business would be staffed and run under each option is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record. The evidence is stated by the market analysis record. What was found is stated by the swot record. Who judges is stated by the role record. What is done about it is stated by the swot record. It starts when the value proposition record is written. It reads the value proposition, constraints and market analysis records. It is held to the venture phase record. The strategy agent performs it. It writes the swot record."
export const e1_2_2_2_1: Element = {
  id: "1.2.2.2.1", level: 5, parent: E1_2_2_2,
  pcf_id: 13289,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "how the business would be staffed and run under each option" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketAnalysis }, TEMPLATE_DRAFT),
    found: proposed({ record: Swot }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: Swot }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 13290, name: "Identify implications for key technology aspects"
// APQC PCF 8.0, element 13290, definition: "Determining key factors for technology ROI, benefits, architecture, etc."
// Ours, printed from the slots below, name: "Carry out the assessment of the technology each option would need"
// Ours, printed from the slots below, definition: "Carry out the assessment of the technology each option would need, so that whether the technology each option would need is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record. The evidence is stated by the money summary record. What was found is stated by the swot record. Who judges is stated by the role record. What is done about it is stated by the swot record. It starts when the value proposition record is written. It reads the value proposition, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the swot record."
export const e1_2_2_2_2: Element = {
  id: "1.2.2.2.2", level: 5, parent: E1_2_2_2,
  pcf_id: 13290,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "the technology each option would need" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    found: proposed({ record: Swot }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: Swot }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Swot, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21606, name: "Evaluate B2B options"
// APQC PCF 8.0, element 21606, definition: "Evaluating future business to business opportunities against past and current approaches and performance. Gather insights into what competitors and other similar organizations are doing and the needs, goals, and expectations of stakeholders and partners to understand potential future impact."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to sell to other businesses"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to sell to other businesses, so that whether each way to sell to other businesses is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the competitor record, the market analysis record and the stakeholder profile record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the business model record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, stakeholder profile, competitor and market analysis records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_3: Element = {
  id: "1.2.2.3", level: 4, parent: E1_2_2,
  pcf_id: 21606,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to sell to other businesses" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Competitor }, { record: MarketAnalysis }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21607, name: "Evaluate B2C options"
// APQC PCF 8.0, element 21607, definition: "Evaluating future business to customer opportunities against past and current approaches and performance. Gather insights into what competitors and other similar organizations are doing and the needs, goals, and expectations of customers and partners to understand potential future impact."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to sell to people who buy for themselves"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to sell to people who buy for themselves, so that whether each way to sell to people who buy for themselves is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the competitor record, the market analysis record, the validation problem record and the stakeholder profile record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the business model record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, stakeholder profile, validation problem, competitor and market analysis records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_4: Element = {
  id: "1.2.2.4", level: 4, parent: E1_2_2,
  pcf_id: 21607,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to sell to people who buy for themselves" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Competitor }, { record: MarketAnalysis }, { record: ValidationProblem }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: BusinessModel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21608, name: "Evaluate partner/alliance options"
// APQC PCF 8.0, element 21608, definition: "Evaluating partnership and alliance opportunities to deliver products/services. Understand existing product and market models in use across the markets you serve, evolving trends, and the cost/benefit of potential new/updated partnership/alliance options."
// Ours, printed from the slots below, name: "Carry out the assessment of each partnership or alliance the business could join"
// Ours, printed from the slots below, definition: "Carry out the assessment of each partnership or alliance the business could join, so that whether each partnership or alliance the business could join is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the market analysis record, the industry anatomy record, the product record and the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, product, market analysis, industry anatomy and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_5: Element = {
  id: "1.2.2.5", level: 4, parent: E1_2_2,
  pcf_id: 21608,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Partner, words: "each partnership or alliance the business could join" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MarketAnalysis }, { record: IndustryAnatomy }, { record: Product }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: MarketAnalysis, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver products / services", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21609, name: "Evaluate IP acquisition options"
// APQC PCF 8.0, element 21609, definition: "Evaluating intellectual property acquisition options available to scale, modernize, and/or extend product/service reach. Understand the cost, risk, timing and lifecycle value of candidate acquisitions."
// Ours, printed from the slots below, name: "Carry out the assessment of each patent, brand or other right the business could buy"
// Ours, printed from the slots below, definition: "Carry out the assessment of each patent, brand or other right the business could buy, so that whether each patent, brand or other right the business could buy is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record. The evidence is stated by the product record and the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, product, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_6: Element = {
  id: "1.2.2.6", level: 4, parent: E1_2_2,
  pcf_id: 21609,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: IpAsset, words: "each patent, brand or other right the business could buy" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to scale , modernize , and/or extend product / service reach", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21610, name: "Evaluate innovation options"
// APQC PCF 8.0, element 21610, definition: "Evaluating innovation options to advance technology, products/services, and/or operational performance."
// Ours, printed from the slots below, name: "Carry out the assessment of each new technology, product or way of working the business could try"
// Ours, printed from the slots below, definition: "Carry out the assessment of each new technology, product or way of working the business could try, so that whether each new technology, product or way of working the business could try is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the research synthesis record, the validation solution record and the product record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, product, research synthesis and validation solution records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_7: Element = {
  id: "1.2.2.7", level: 4, parent: E1_2_2,
  pcf_id: 21610,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each new technology, product or way of working the business could try" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ResearchSynthesis }, { record: ValidationSolution }, { record: Product }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Product, place: "inside" },
    { record: ResearchSynthesis, place: "inside" },
    { record: ValidationSolution, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 21611, name: "Evaluate sustainability options"
// APQC PCF 8.0, element 21611, definition: "Evaluating sustainability requirements, stakeholder expectations, and value proposition for options. Understand the potential activities and changes across environmental, social, and governance, the effort required, cost to implement, and benefits gained. The analysis should consider sustainable product/service lifecycles, operations, infrastructure, performance, and workforce."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to do less harm to people and the environment"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to do less harm to people and the environment, so that whether each way to do less harm to people and the environment is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record and the stakeholder profile record. The evidence is stated by the product record and the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, stakeholder profile, product, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_8: Element = {
  id: "1.2.2.8", level: 4, parent: E1_2_2,
  pcf_id: 21611,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to do less harm to people and the environment" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed([{ record: Constraints }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    evidence: proposed([{ record: Product }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19950, name: "Evaluate global support options"
// APQC PCF 8.0, element 19950, definition: "Evaluating options for global support services and functions. This should include structure, scale, adaptability to change, and alternative delivery models to balance cost, performance, and customer value."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to organize support work across countries"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to organize support work across countries, so that whether each way to organize support work across countries is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the mission record. The evidence is stated by the stakeholder profile record, the product record and the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, stakeholder profile, product and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_9: Element = {
  id: "1.2.2.9", level: 4, parent: E1_2_2,
  pcf_id: 19950,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to organize support work across countries" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Mission }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: StakeholderProfile }, { record: Product }, { record: MoneySummary }], TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Product, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 19951, name: "Evaluate shared services options"
// APQC PCF 8.0, element 19951, definition: "Evaluating options for shared services and support functions. This should include structure, scale, adaptability to change, and alternative delivery models to balance cost, performance, and operational efficiencies."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to share support work between parts of the business"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to share support work between parts of the business, so that whether each way to share support work between parts of the business is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the constraints record. The evidence is stated by the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_10: Element = {
  id: "1.2.2.10", level: 4, parent: E1_2_2,
  pcf_id: 19951,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to share support work between parts of the business" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    evidence: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 14197, name: "Evaluate lean/continuous improvement options"
// APQC PCF 8.0, element 14197, definition: "Evaluating options to enhance and optimize processes and functional areas. Understand alternatives to strengthen business capabilities, enhance process efficiencies, and advance performance standards."
// Ours, printed from the slots below, name: "Carry out the assessment of each way to make the work faster, cheaper or better"
// Ours, printed from the slots below, definition: "Carry out the assessment of each way to make the work faster, cheaper or better, so that whether each way to make the work faster, cheaper or better is good enough is known from evidence, and something is done about it. What is looked at is stated by the value proposition record. It is held against the goal record and the constraints record. The evidence is stated by the money summary record. What was found is stated by the value proposition record. Who judges is stated by the role record. What is done about it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the value proposition, goal, constraints and money summary records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition record."
export const e1_2_2_11: Element = {
  id: "1.2.2.11", level: 4, parent: E1_2_2,
  pcf_id: 14197,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ValueProposition, words: "each way to make the work faster, cheaper or better" }, {
    of: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    against: proposed([{ record: Goal }, { record: Constraints }], TEMPLATE_DRAFT),
    evidence: proposed({ record: MoneySummary }, TEMPLATE_DRAFT),
    found: proposed({ record: ValueProposition }, TEMPLATE_DRAFT),
    by: proposed({ record: Role }, TEMPLATE_DRAFT),
    next: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ValueProposition, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ValueProposition, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to strengthen business capabilities", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
