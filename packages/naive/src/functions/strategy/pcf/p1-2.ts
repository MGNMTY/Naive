// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1, E1_2_6_3 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { Bet } from "../../../records/types/bet.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Mission } from "../../../records/types/mission.record.ts";
import { Swot } from "../../../records/types/swot.record.ts";
import { ValueProposition } from "../../../records/types/value-proposition.record.ts";
import { Values } from "../../../records/types/values.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ObjectivePerformanceComputation = owed("objective-performance", "computation", "a computation with no module yet");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const LongTermStrategy = owed("long-term-strategy", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10015, name: "Develop business strategy"
// APQC PCF 8.0, element 10015, definition: "Developing an organization's mission statement, strategy, and business design. Create a concise statement that clearly articulates the mission of the organization, outlining practicable targets to Establish a strategic vision [10020]. Delineate strategic options by matching these alternatives with the organization's internal capabilities. Create an organizational design, and identify goals by developing strategies at the functional and process levels."
// Ours, printed from the slots below, name: "Develop the strategy for getting the business from today to its vision"
// Ours, printed from the slots below, definition: "Develop the strategy for getting the business from today to its vision, so that the separate choices about getting the business from today to its vision pull the same way. The goal it serves is stated by the mission record and the goal record. What stands in the way is stated by the swot record. The approach chosen is stated by the value proposition record, the long term strategy record and the customer experience strategy record. What it chooses not to do is stated by the values record. Why it should work is stated by the bet record. Whether it works is seen from objective performance, which activity 1.2.6.3 computes. It is settled, and changed, only by the decision rights record. It starts when the vision is accepted, the founder opens the business strategy document, a bet review falls due, the value proposition is accepted, a strategic initiative changes, the long-term strategy changes, the team plan no longer covers the goals, the mission is accepted, the long-term strategy is accepted, a period ends, a goal changes, a product line is added, the customer profile is accepted, bugs cross a line, the strategy changes or a stakeholder update falls due. It reads the constraints, market analysis, industry anatomy, competitor, research synthesis, validation pricing, validation solution, ownership, strategic initiative, team plan, validation team, venture goal, product market fit, money summary, stakeholder profile, validation problem, validation interview, validation feedback, product, product capability, bug, marketing brand, vision and marketing message records. It is held to the founder agreement, delegation, decision rights, exit criteria of the phase, venture phase and publication policy records. The strategy agent performs it. It writes the mission, values, value proposition, swot, bet, long term strategy, exit, goal and customer experience strategy records. It records the organizational design decision. It raises a request to communicate mission, a request to realign, a team plan request, a request to refine unit and a request to communicate. It computes cross functional alignment and objective performance. It compiles strategic plan, business-unit strategy view and strategy brief."
export const e1_2: Element = {
  id: "1.2", level: 2, parent: E1,
  pcf_id: 10015,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: Vision, words: "getting the business from today to its vision" }, {
    end: proposed([{ record: Mission }, { record: Goal }], TEMPLATE_DRAFT),
    obstacle: proposed({ record: Swot }, TEMPLATE_DRAFT),
    approach: proposed([{ record: ValueProposition }, { record: LongTermStrategy }, { record: CustomerExperienceStrategy }], TEMPLATE_DRAFT),
    gives_up: proposed({ record: Values }, TEMPLATE_DRAFT),
    grounds: proposed({ record: Bet }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ObjectivePerformanceComputation, from: E1_2_6_3 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to Establish a strategic vision", DEFINITION_CUE, 0.72, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
