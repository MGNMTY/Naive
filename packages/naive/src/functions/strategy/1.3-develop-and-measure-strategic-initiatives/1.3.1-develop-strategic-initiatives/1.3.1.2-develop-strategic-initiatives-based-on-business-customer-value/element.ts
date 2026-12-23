import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, LongTermStrategy, StrategyAgent } from "../../../../shared/owed.ts";
import { E1_3_1 } from "../../../handles.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";
import { ValidationPlan } from "../../../../../records/types/validation-plan.record.ts";

// APQC PCF 8.0, element 19976, name: "Develop strategic initiatives based on business/customer value"
// APQC PCF 8.0, element 19976, definition: "Creating a statement of the organization's direction based on what is considered \"value\" to the customer or business."
// Ours, printed from the slots below, name: "Draft the project for meeting a goal that comes first"
// Ours, printed from the slots below, definition: "Draft the project for meeting a goal that comes first, so that meeting a goal that comes first is finished once, on time, for what was agreed. What it makes is stated by the strategic initiative record. What is in it and out of it is stated by nothing, because a strategic project does not say what it leaves out. When it starts and ends is stated by the strategic initiative record. The money and hours it may use are stated by the strategic initiative record. Who works on it is stated by the strategic initiative record. What could stop it is stated by the validation plan record. The result is accepted only by the decision rights record. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the goal, customer experience strategy, long term strategy, money summary and validation plan records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_1_2: Element = {
  id: "1.3.1.2", level: 4, parent: E1_3_1,
  pcf_id: 19976,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("draft", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: StrategicInitiative, words: "meeting a goal that comes first" }, {
    result: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    scope: proposed({ none: "a strategic project does not say what it leaves out" }, TEMPLATE_DRAFT),
    dates: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    cost: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    people: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    risks: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ValidationPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
