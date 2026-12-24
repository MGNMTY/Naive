import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { LongTermStrategy, StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_2 } from "../../../handles.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MarketAnalysis } from "../../../../../records/types/market-analysis.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Swot } from "../../../../../records/types/swot.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";
import { ValidationSolution } from "../../../../../records/types/validation-solution.record.ts";
import { ValueProposition } from "../../../../../records/types/value-proposition.record.ts";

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
