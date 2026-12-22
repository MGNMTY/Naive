// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E3_1, E3_1_2, E3_1_2_1, E3_1_2_2, E3_1_2_4 } from "./handles.ts";
import { E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E1_2_2, E1_2_3, E1_2_7, E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { AssessmentTemplate, CapabilityTemplate, DecisionTemplate, FeedbackTemplate, InvestmentPortfolio } from "../../metamodel/head-nouns.ts";
import { Campaign } from "../../../records/types/campaign.record.ts";
import { Competitor } from "../../../records/types/competitor.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { MarketAnatomy } from "../../../records/types/market-anatomy.record.ts";
import { MarketStudy } from "../../../records/types/market-study.record.ts";
import { MarketingPlan } from "../../../records/types/marketing-plan.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Segment } from "../../../records/types/segment.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OpportunityValueComputation = owed("opportunity-value", "computation", "a computation with no module yet");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");
const OpportunityValue = owed("opportunity-value", "record-type", "a derived record type with no module yet");
const ProductMarketFit = owed("product-market-fit", "record-type", "the function views name it; its schema is not built");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const GoalChanged = owed("goal-changed", "trigger", "an event with no module yet", "a goal changes");
const SegmentAdded = owed("segment-added", "trigger", "an event with no module yet", "a segment is added");
const SegmentSizeChanged = owed("segment-size-changed", "trigger", "an event with no module yet", "a segment's size changes");

// APQC PCF 8.0, element 10107, name: "Evaluate and prioritize market opportunities"
// APQC PCF 8.0, element 10107, definition: "Appraising market opportunities by quantifying and subjecting them to prioritization, as well as validation tests. Closely examine the market opportunities that have been identified by Perform customer and market intelligence analysis [10106]. Triangulate those opportunities to capitalize by finding a fit between identified opportunities and the composite of organizational capabilities and business strategy."
// Ours, printed from the slots below, name: "Evaluate and rank the portfolio of market opportunities"
// Ours, printed from the slots below, definition: "Evaluate and rank the portfolio of market opportunities, so that money and time go to the market opportunities that serve the business best, and stop going to the rest. What is in it is stated by the segment record. Each is judged by opportunity value, which activity 3.1.2.1 computes, the goal record and the product capability record. How much each one gets is stated by nothing, because a segment has a priority and no amount of money or time. How the whole is balanced is stated by the long term strategy record. What leaves it, and why, is stated by the segment record. Who decides is stated by the decision rights record. It starts when a segment is added, a segment's size changes or a goal changes. It reads the segment, market study, market anatomy, goal, long term strategy, constraints, product capability and product market fit records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment and market study records. It computes opportunity value."
export const e3_1_2: Element = {
  id: "3.1.2", level: 3, parent: E3_1,
  pcf_id: 10107,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("evaluate and rank", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Segment, words: "market opportunities" }, {
    members: proposed({ record: Segment }, TEMPLATE_DRAFT),
    judged_by: proposed([{ computed: OpportunityValueComputation, from: E3_1_2_1 }, { record: Goal }, { record: ProductCapability }], TEMPLATE_DRAFT),
    share: proposed({ none: "a segment has a priority and no amount of money or time" }, TEMPLATE_DRAFT),
    balance: proposed({ record: LongTermStrategy }, TEMPLATE_DRAFT),
    dropped: proposed({ record: Segment }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: MarketStudy, type: "stored", place: "inside" },
    { record: OpportunityValue, type: "computed", place: "inside", by: OpportunityValueComputation },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnatomy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SegmentAdded },
    { kind: "event", ref: SegmentSizeChanged },
    { kind: "event", ref: GoalChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to capitalize by finding a fit between identified opportunities and the composite of organizational capabilities and business strategy", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: proposed([{"to":E1_3_3,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_2_2,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E1_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 10116, name: "Quantify market opportunities"
// APQC PCF 8.0, element 10116, definition: "Attaching quantifiable indicators to opportunities that have been identified in the market. Compute estimated figures of the approximate value that can be captured with the provision of existing products/services (i.e., the extent of financial benefits that can be reaped in the market)."
// Ours, printed from the slots below, name: "Work out the assessment of a market opportunity's size and worth"
// Ours, printed from the slots below, definition: "Work out the assessment of a market opportunity's size and worth, so that whether a market opportunity's size and worth is good enough is known from evidence, and something is done about it. What is looked at is stated by the segment record. It is held against nothing, because no record sets the least a market opportunity must be worth. The evidence is stated by the market study record and the market anatomy record. What was found is stated by opportunity value, which activity 3.1.2.1 computes and the segment record. Who judges is stated by the decision rights record. What is done about it is stated by the segment record. It starts when a segment is added, a segment's size changes or a goal changes. It reads the segment, market study and market anatomy records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment record. It computes opportunity value."
export const e3_1_2_1: Element = {
  id: "3.1.2.1", level: 4, parent: E3_1_2,
  pcf_id: 10116,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.57), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Segment, words: "a market opportunity's size and worth" }, {
    of: proposed({ record: Segment }, TEMPLATE_DRAFT),
    against: proposed({ none: "no record sets the least a market opportunity must be worth" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MarketStudy }, { record: MarketAnatomy }], TEMPLATE_DRAFT),
    found: proposed([{ computed: OpportunityValueComputation, from: E3_1_2_1 }, { record: Segment }], TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Segment, type: "stored", place: "inside" },
    { record: OpportunityValue, type: "computed", place: "inside", by: OpportunityValueComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10117, name: "Determine target segments"
// APQC PCF 8.0, element 10117, definition: "Identifying the targeted segment of customers. Deduce those particular customer segments that are to be targeted from among the market segments."
// Ours, printed from the slots below, name: "Make the decision about which customer groups to target"
// Ours, printed from the slots below, definition: "Make the decision about which customer groups to target, so that the choice about which customer groups to target is made once, by the one who may make it, for reasons that can be read later. The question is stated by the segment record. What could be chosen is stated by the segment record. The options are judged by the market anatomy record and the market study record. What is known about each option is stated by opportunity value, which activity 3.1.2.1 computes and the market study record. Who may decide is stated by the decision rights record. What follows from it is stated by the marketing plan record and the campaign record. It starts when the opportunity value record is written. It reads the segment, market study, market anatomy and opportunity value records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment record."
export const e3_1_2_2: Element = {
  id: "3.1.2.2", level: 4, parent: E3_1_2,
  pcf_id: 10117,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Segment, words: "which customer groups to target" }, {
    question: proposed({ record: Segment }, TEMPLATE_DRAFT),
    options: proposed({ record: Segment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: MarketAnatomy }, { record: MarketStudy }], TEMPLATE_DRAFT),
    evidence: proposed([{ computed: OpportunityValueComputation, from: E3_1_2_1 }, { record: MarketStudy }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: MarketingPlan }, { record: Campaign }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Segment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnatomy, place: "inside" },
    { record: OpportunityValue, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 18941, name: "Identify under-served and saturated market segments"
// APQC PCF 8.0, element 18941, definition: "Determining which groups of potential customers do not yet, or already do have access to the product or a service that the company produces or markets. Use those findings to create specialized product offerings and differentiated marketing campaigns."
// Ours, printed from the slots below, name: "Carry out the assessment of the supply each customer group already has"
// Ours, printed from the slots below, definition: "Carry out the assessment of the supply each customer group already has, so that whether the supply each customer group already has is good enough is known from evidence, and something is done about it. What is looked at is stated by the segment record. It is held against the market study record. The evidence is stated by the market anatomy record and the competitor record. What was found is stated by nothing, because a segment has no field that says it is underserved or already full. Who judges is stated by the decision rights record. What is done about it is stated by the segment record. It starts when the opportunity value record is written. It reads the segment, market study and market anatomy records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the segment record."
export const e3_1_2_2_1: Element = {
  id: "3.1.2.2.1", level: 5, parent: E3_1_2_2,
  pcf_id: 18941,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Segment, words: "the supply each customer group already has" }, {
    of: proposed({ record: Segment }, TEMPLATE_DRAFT),
    against: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: MarketAnatomy }, { record: Competitor }], TEMPLATE_DRAFT),
    found: proposed({ none: "a segment has no field that says it is underserved or already full" }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Segment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: MarketStudy, place: "inside" },
    { record: MarketAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10118, name: "Prioritize opportunities consistent with capabilities and overall business strategy"
// APQC PCF 8.0, element 10118, definition: "Creating an index of market opportunities and arranging them in order of preference. Prioritize based on the opportunities' adherence to the overall business strategy. Correlate with the competencies and capacities that the organization, as a whole, processes."
// Ours, printed from the slots below, name: "Make the decision about which market opportunities come first"
// Ours, printed from the slots below, definition: "Make the decision about which market opportunities come first, so that the choice about which market opportunities come first is made once, by the one who may make it, for reasons that can be read later. The question is stated by the segment record. What could be chosen is stated by the segment record. The options are judged by the goal record, the long term strategy record, the constraints record and the product capability record. What is known about each option is stated by opportunity value, which activity 3.1.2.1 computes. Who may decide is stated by the decision rights record. What follows from it is stated by the segment record and the marketing plan record. It starts when the opportunity value record is written. It reads the segment, opportunity value, goal, long term strategy, constraints and product capability records. It is held to the decision rights record. The founder performs it. It writes the segment record."
export const e3_1_2_3: Element = {
  id: "3.1.2.3", level: 4, parent: E3_1_2,
  pcf_id: 10118,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Segment, words: "which market opportunities come first" }, {
    question: proposed({ record: Segment }, TEMPLATE_DRAFT),
    options: proposed({ record: Segment }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Goal }, { record: LongTermStrategy }, { record: Constraints }, { record: ProductCapability }], TEMPLATE_DRAFT),
    evidence: proposed({ computed: OpportunityValueComputation, from: E3_1_2_1 }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ record: Segment }, { record: MarketingPlan }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Segment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: OpportunityValue, place: "inside" },
    { record: Goal, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10119, name: "Validate opportunities"
// APQC PCF 8.0, element 10119, definition: "Confirming the practicability and reasonableness of the market opportunities that have been identified. Give substance to the real-time feasibility of the market opportunities."
// Ours, printed from the slots below, name: "Carry out the assessment of a market opportunity's chance of working in practice"
// Ours, printed from the slots below, definition: "Carry out the assessment of a market opportunity's chance of working in practice, so that whether a market opportunity's chance of working in practice is good enough is known from evidence, and something is done about it. What is looked at is stated by the segment record. It is held against the product market fit record and the product capability record. The evidence is stated by the market study record. What was found is stated by the market study record. Who judges is stated by the decision rights record. What is done about it is stated by the segment record. It starts when the segment record is written. It reads the segment, product capability and product market fit records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_2_4: Element = {
  id: "3.1.2.4", level: 4, parent: E3_1_2,
  pcf_id: 10119,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Segment, words: "a market opportunity's chance of working in practice" }, {
    of: proposed({ record: Segment }, TEMPLATE_DRAFT),
    against: proposed([{ record: ProductMarketFit }, { record: ProductCapability }], TEMPLATE_DRAFT),
    evidence: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    found: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    next: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10120, name: "Test with customers/consumers"
// APQC PCF 8.0, element 10120, definition: "Validating identified market opportunities by testing company's offerings on limited-size samples of the consumer population that are hypothesized to be representative of the target market at large and to have similar purchasing behavior. The feedback gained through consumer testing can be used to modify or reject product offerings before their full-scale launch, saving the company valuable resources, should the initial offering not be successful."
// Ours, printed from the slots below, name: "Collect the feedback on an offer tried out on a few buyers"
// Ours, printed from the slots below, definition: "Collect the feedback on an offer tried out on a few buyers, so that what people think of an offer tried out on a few buyers changes what the business does next. Who gave it is stated by the market study record. What it is about is stated by the market study record. What they said is stated by the market study record. What it adds up to is stated by the market study record and the product market fit record. What was done with it is stated by the segment record. It starts when the segment record is written. It reads the segment and product market fit records. It is held to the decision rights record. The founder performs it. It writes the market study record."
export const e3_1_2_4_1: Element = {
  id: "3.1.2.4.1", level: 5, parent: E3_1_2_4,
  pcf_id: 10120,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("collect", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: ProductMarketFit, words: "an offer tried out on a few buyers" }, {
    from: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    about: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    says: proposed({ record: MarketStudy }, TEMPLATE_DRAFT),
    means: proposed([{ record: MarketStudy }, { record: ProductMarketFit }], TEMPLATE_DRAFT),
    answer: proposed({ record: Segment }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: ProductMarketFit, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("consumer testing can be used to modify", DEFINITION_CUE, 0.82, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};

// APQC PCF 8.0, element 10121, name: "Confirm internal capabilities"
// APQC PCF 8.0, element 10121, definition: "Verifying that the company has sufficient infrastructure and resources to deliver their offerings in a timely and cost-effective manner, and that it is able to scale up from the small-scale market samples, used for consumer testing, to the entire identified market segment."
// Ours, printed from the slots below, name: "Confirm the capability for serving a whole customer group"
// Ours, printed from the slots below, definition: "Confirm the capability for serving a whole customer group, so that the business can do what serving a whole customer group asks of it when it is needed. What it lets the business do is stated by the product capability record. How well it can do it today is stated by the product capability record and the market study record. How well it needs to is stated by the segment record. It rests on the team plan record and the connection record. What the shortfall costs is stated by nothing, because no record puts a cost on being unable to serve a customer group. Who answers for it is stated by the product capability record. It starts when the segment record is written. It reads the segment and product capability records. It is held to the decision rights record. The marketing and sales agent performs it. It writes the market study record."
export const e3_1_2_4_2: Element = {
  id: "3.1.2.4.2", level: 5, parent: E3_1_2_4,
  pcf_id: 10121,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("confirm", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ProductCapability, words: "serving a whole customer group" }, {
    does: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
    level: proposed([{ record: ProductCapability }, { record: MarketStudy }], TEMPLATE_DRAFT),
    needed: proposed({ record: Segment }, TEMPLATE_DRAFT),
    rests_on: proposed([{ record: TeamPlan }, { record: Connection }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on being unable to serve a customer group" }, TEMPLATE_DRAFT),
    owner: proposed({ record: ProductCapability }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MarketStudy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Segment, place: "inside" },
    { record: ProductCapability, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
