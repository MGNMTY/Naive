import { BUSINESS } from "../../../../core/element-id.ts";
import { readersOfWhatItWrites, readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BudgetChanged, InformRequest, StartInitiativeRequest, StrategyAgent } from "../../../shared/owed.ts";
import { E1_3, E1_3_3_2, E1_3_5 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { PrioritizationModel } from "../../../../records/types/prioritization-model.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const CandidateInitiativesScored = owed("candidate-initiatives-scored", "trigger", "an event with no module yet", "the candidate initiatives are scored");

// APQC PCF 8.0, element 10059, name: "Select strategic initiatives"
// APQC PCF 8.0, element 10059, definition: "Selecting relevant projects of strategic significance that create opportunities for the organization to realize its long-term objectives, on the basis of their suitability to the organization's constraints and reality. Select from the process Evaluate strategic initiatives [10058], based on their applicability and feasibility for the organization. Enlist senior management, especially strategy personnel."
// Ours, printed from the slots below, name: "Make the decision about which strategic projects to pay for"
// Ours, printed from the slots below, definition: "Make the decision about which strategic projects to pay for, so that the choice about which strategic projects to pay for is made once, by the one who may make it, for reasons that can be read later. The question is stated by the goal record. What could be chosen is stated by the strategic initiative record. The options are judged by the constraints record, the money summary record and the team plan record. What is known about each option is stated by the strategic initiative record. Who may decide is stated by the decision rights record. What follows from it is stated by a request to inform that activity 1.3.3.2 raises and a request to start initiative that process 1.3.5 raises. It starts when the candidate initiatives are scored or the budget changes. It reads the constraints, money summary and team plan records. It is held to the decision rights record. The strategy agent performs it. It writes the strategic initiative and prioritization model records. It raises a request to inform."
export const e1_3_3: Element = {
  id: "1.3.3", level: 3, parent: E1_3,
  pcf_id: 10059,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: StrategicInitiative, words: "which strategic projects to pay for" }, {
    question: proposed({ record: Goal }, TEMPLATE_DRAFT),
    options: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    criteria: proposed([{ record: Constraints }, { record: MoneySummary }, { record: TeamPlan }], TEMPLATE_DRAFT),
    evidence: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed([{ request: InformRequest, raised_by: E1_3_3_2 }, { request: StartInitiativeRequest, raised_by: E1_3_5 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: StrategicInitiative, type: "stored", place: "inside" },
    { record: PrioritizationModel, type: "stored", place: "inside" },
    { record: InformRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CandidateInitiativesScored },
    { kind: "event", ref: BudgetChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("for the organization to realize its long - term objectives", DEFINITION_CUE, 0.99),
  arrows: derived(readersOfWhatItWrites),
};
