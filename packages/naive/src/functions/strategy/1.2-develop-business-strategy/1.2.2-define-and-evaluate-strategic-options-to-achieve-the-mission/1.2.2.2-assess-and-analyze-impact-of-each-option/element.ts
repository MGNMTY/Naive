import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_2 } from "../../../handles.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { ResearchSynthesis } from "../../../../../records/types/research-synthesis.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { ValidationSolution } from "../../../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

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
