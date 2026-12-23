import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MissionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { StakeholderProfile, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_2_1 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Constraints } from "../../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { ValidationProblem } from "../../../../../records/types/validation-problem.record.ts";
import { Venture } from "../../../../../records/types/venture.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";

const VentureGoal = owed("venture-goal", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10045, name: "Formulate mission"
// APQC PCF 8.0, element 10045, definition: "Outlining actionable objectives that effectively set a course to fulfill the organization's vision. In this fundamental activity, articulate certain goals or targets in broad but practicable terms to reach long-term objectives."
// Ours, printed from the slots below, name: "Write down the mission of the business"
// Ours, printed from the slots below, definition: "Write down the mission of the business, so that anyone in the business can tell what is their work and what is not. Whom it serves is stated by the mission record and the stakeholder profile record. What it does for them is stated by the mission record. Why that matters is stated by the mission record and the validation problem record. What it rules out is stated by the constraints record. It is settled, and changed, only by the decision rights record. It starts when the vision is accepted or the founder opens the business strategy document. It reads the venture goal, vision, validation problem, stakeholder profile and constraints records. It is held to the decision rights record. The strategy agent performs it. It writes the mission record."
export const e1_2_1_2: Element = {
  id: "1.2.1.2", level: 4, parent: E1_2_1,
  pcf_id: 10045,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("write down", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MissionTemplate, { of: Venture, words: "the business" }, {
    for: proposed([{ record: Mission }, { record: StakeholderProfile }], TEMPLATE_DRAFT),
    does: proposed({ record: Mission }, TEMPLATE_DRAFT),
    why: proposed([{ record: Mission }, { record: ValidationProblem }], TEMPLATE_DRAFT),
    not: proposed({ record: Constraints }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Mission, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: VentureGoal, place: "inside" },
    { record: Vision, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E1_2_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to fulfill the organization 's vision", DEFINITION_CUE, 1),
  arrows: derived(readersOfWhatItWrites),
};
