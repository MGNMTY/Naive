import { E13_2_3 } from "../../../capabilities/handles.ts";
import { E9_4_1 } from "../../../finance/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, LongTermStrategy, StrategyAgent } from "../../../shared/owed.ts";
import { E1_3, E1_3_2, E1_3_4, E1_3_6, E1_3_7 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { ValidationPlan } from "../../../../records/types/validation-plan.record.ts";

const ObjectivesAccepted = owed("objectives-accepted", "trigger", "an event with no module yet", "the objectives are accepted");
const CustomerExperienceRoadmapChanged = owed("customer-experience-roadmap-changed", "trigger", "an event with no module yet", "the customer experience roadmap changes");

// APQC PCF 8.0, element 10057, name: "Develop strategic initiatives"
// APQC PCF 8.0, element 10057, definition: "Developing strategic projects that help fulfill long-term goals. Develop time-bound projects that are discretionary in nature and lie beyond the scope of the organization's routine operations."
// Ours, printed from the slots below, name: "Propose each idea for a strategic project"
// Ours, printed from the slots below, definition: "Propose each idea for a strategic project, so that a good idea for a strategic project is not lost, and a weak one is dropped early. The thing itself is stated by the strategic initiative record. Who had it is stated by nothing, because no record says who first proposed a project. The need it would meet is stated by the goal record and the customer experience strategy record. What it could be worth is stated by the strategic initiative record. The cheapest way to find out is stated by the validation plan record. Whether it is taken up, kept or dropped is stated by the strategic initiative record. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the goal, customer experience strategy, long term strategy, money summary and validation plan records. The strategy agent performs it. It writes the strategic initiative record."
export const e1_3_1: Element = {
  id: "1.3.1", level: 3, parent: E1_3,
  pcf_id: 10057,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("propose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: StrategicInitiative, words: "a strategic project" }, {
    what: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who first proposed a project" }, TEMPLATE_DRAFT),
    need: proposed([{ record: Goal }, { record: CustomerExperienceStrategy }], TEMPLATE_DRAFT),
    worth: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    test: proposed({ record: ValidationPlan }, TEMPLATE_DRAFT),
    fate: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: LongTermStrategy, place: "inside" },
    { record: MoneySummary, place: "inside" },
    { record: ValidationPlan, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ObjectivesAccepted },
    { kind: "event", ref: CustomerExperienceRoadmapChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_3_2,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E1_3_4,"kind":"input"},{"to":E1_3_6,"kind":"input"},{"to":E9_4_1,"kind":"input"},{"to":E13_2_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
