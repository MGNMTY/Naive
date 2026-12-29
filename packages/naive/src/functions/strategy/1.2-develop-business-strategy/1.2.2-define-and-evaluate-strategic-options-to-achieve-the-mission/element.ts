import { BUSINESS } from "../../../../core/element-id.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { LongTermStrategy, MissionAccepted, StakeholderProfile, StrategyAgent, VenturePhaseControl } from "../../../shared/owed.ts";
import { E1_2, E1_3_3 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { Competitor } from "../../../../records/types/competitor.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../../records/types/industry-anatomy.record.ts";
import { MarketAnalysis } from "../../../../records/types/market-analysis.record.ts";
import { MaterialTopic } from "../../../../records/types/material-topic.record.ts";
import { Mission } from "../../../../records/types/mission.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { Swot } from "../../../../records/types/swot.record.ts";
import { ValidationPricing } from "../../../../records/types/validation-pricing.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../../records/types/value-proposition.record.ts";

const BetReviewDue = owed("bet-review-due", "trigger", "a schedule with no module yet", "a bet review falls due");

// APQC PCF 8.0, element 10038, name: "Define and evaluate strategic options to achieve the mission"
// APQC PCF 8.0, element 10038, definition: "Assessing sets of strategic decisions designed to drive the organization's long-term objectives. Identify various strategies concerning core functional areas. Appraise strategic options in light of auxiliary decision frameworks that ensure smooth functioning, the advancement of functional efficiencies, and vitality. Involve senior management executives, especially strategy and/or business unit personnel, with need-based consultative assistance from professional services providers."
// Ours, printed from the slots below, name: "Prepare the decision about which way to reach the mission"
// Ours, printed from the slots below, definition: "Prepare the decision about which way to reach the mission, so that the choice about which way to reach the mission is made once, by the one who may make it, for reasons that can be read later. The question is stated by the mission record. What could be chosen is stated by the value proposition record. The options are judged by the goal record and the constraints record. What is known about each option is stated by the swot record and the bet record. Who may decide is stated by the decision rights record. What follows from it is stated by the long term strategy record. It starts when the mission is accepted or a bet review falls due. It reads the mission, validation problem, stakeholder profile, constraints, goal, market analysis, industry anatomy, competitor, money summary, product, research synthesis, validation pricing and validation solution records. It is held to the venture phase record. The strategy agent performs it. It writes the value proposition, material topic, swot and bet records."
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
    { record: MaterialTopic, type: "stored", place: "inside" },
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
