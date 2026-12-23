// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_2_6_3, E1_3_4_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../metamodel/sources.ts";
import { StrategyTemplate, VisionTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { ResearchSynthesis } from "../../../records/types/research-synthesis.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { Venture } from "../../../records/types/venture.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { STRATEGY_LEVEL_1_CONTRACT } from "../level-1-contract.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const InitiativePerformanceComputation = owed("initiative-performance", "computation", "a computation with no module yet");
const ObjectivePerformanceComputation = owed("objective-performance", "computation", "a computation with no module yet");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10002, name: "Develop Vision and Strategy"
// APQC PCF 8.0, element 10002, definition: "Establishing a direction and vision for an organization. This involves defining the business concept and long-term vision, as well as developing the business strategy and managing strategic initiatives. Processes in this category focus on creating a vision, a mission, and strategic objectives, and culminate in creating measures to ensure that the organization is moving in the desired direction."
// Ours, printed from the slots below, name: "Develop the strategy for the whole business"
// Ours, printed from the slots below, definition: "Develop the strategy for the whole business, so that the separate choices about the whole business pull the same way. The goal it serves is stated by the vision record and the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the value proposition record, the long term strategy record and the business model record. What it chooses not to do is stated by the values record. Why it should work is stated by the validation problem record, the research synthesis record and the bet record. Whether it works is seen from objective performance, which activity 1.2.6.3 computes and initiative performance, which activity 1.3.4.3 computes. It is settled, and changed, only by the decision rights record. Its other object is the vision of the whole business, so that anyone who chooses for the whole business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the vision record. The date it is meant for is stated by the vision record. Why this end was chosen is stated by the validation problem record. How it is seen to come closer is the goal record. It is settled, and changed, only by the decision rights record. It reads the stakeholder list, money summary, product, product capability, marketing brand, marketing message, budget, ownership, team plan, validation team, bug, connection, venture goal and people records. It is held to the decision rights, delegation, founder agreement, publication policy, venture phase and exit criteria records. The strategy lead performs it. It writes the mission, values, vision, value proposition, goal, strategic initiative, stakeholder profile, business model, customer experience strategy and long term strategy records. It compiles one pager, business plan, pitch deck, swot and strategic plan."
export const e1: Element = {
  id: "1.0", level: 1, parent: BUSINESS,
  pcf_id: 10002,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Venture, words: "the whole business" }, {
    end: proposed([{ record: Vision }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed([{ record: ValueProposition }, { record: LongTermStrategy }, { record: BusinessModel }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Values }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: ValidationProblem }, { record: ResearchSynthesis }, { record: Bet }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, { computed: InitiativePerformanceComputation, from: E1_3_4_3 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(VisionTemplate, { of: Venture, words: "the whole business" }, {
      end_state: proposed({ record: Vision }, TEMPLATE_DRAFT),
      horizon: proposed({ record: Vision }, TEMPLATE_DRAFT),
      grounds: proposed({ record: ValidationProblem }, TEMPLATE_DRAFT),
      progress: proposed({ record: Goal }, TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  ...STRATEGY_LEVEL_1_CONTRACT,
  trigger: hole("a function's contract is its boundary, which a person writes and confirms (B2)"),
  conditions: hole("it follows the function's contract, which a person writes and confirms (B2)"),
  arrows: hole("its links to the other functions follow the contract above, once a person confirms it (B2)"),
};
