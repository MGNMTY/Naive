import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_1 } from "../../../handles.ts";
import { ProductsAgent, TechnologyAssessment } from "../../../../shared/owed.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10071, name: "Develop new technologies"
// APQC PCF 8.0, element 10071, definition: "Developing new technologies from scratch to integrate into a revised portfolio of solutions. Develop new technological processes, models, and/or implements in- house, with the objective of improving existing solutions or creating new ones. Consider market realities, as well as the portfolio of products/services. Assess the results in conjunction with senior executives and personnel responsible for the design, processing, and delivery of these solutions. Engage the R&D function, and consider external sources such as offshore providers, specialized research agencies, and crowdsourcing communities."
// Ours, printed from the slots below, name: "Run the project for making and trying out a new technology"
// Ours, printed from the slots below, definition: "Run the project for making and trying out a new technology, so that making and trying out a new technology is finished once, on time, for what was agreed. What it makes is stated by the technology assessment record. What is in it and out of it is stated by the bet record and the constraints record. When it starts and ends is stated by nothing, because no record says when a trial of a technology starts and ends. The money and hours it may use are stated by the budget record and the technology assessment record. Who works on it is stated by the team plan record. What could stop it is stated by the constraints record. The result is accepted only by the decision rights record. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, connection and bet records. It is held to the constraints and budget records. The products agent performs it. It writes the technology assessment record."
export const e2_2_1_2: Element = {
  id: "2.2.1.2", level: 4, parent: E2_2_1,
  pcf_id: 10071,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: TechnologyAssessment, words: "making and trying out a new technology" }, {
    result: proposed({ record: TechnologyAssessment }, TEMPLATE_DRAFT),
    scope: proposed([{ record: Bet }, { record: Constraints }], TEMPLATE_DRAFT),
    dates: proposed({ none: "no record says when a trial of a technology starts and ends" }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Budget }, { record: TechnologyAssessment }], TEMPLATE_DRAFT),
    people: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    risks: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Bet, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Constraints, source: E2_2_1 },
    { ref: Budget, source: E2_2_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
