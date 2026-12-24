import { BUSINESS } from "../../../../core/element-id.ts";
import { E3_5_2, E3_5_5 } from "../../../marketing-and-sales/handles.ts";
import { type Element, hole, objectOf, proposed } from "../../../metamodel/element.ts";
import { VisionTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_4_2 } from "../../../service-delivery/handles.ts";
import { AlignmentMap, StakeholderList } from "../../../shared/owed.ts";
import { fromParent } from "../from-parent.ts";
import { E1_1, E1_1_4_1 } from "../../handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ValidationProblem } from "../../../../records/types/validation-problem.record.ts";
import { Vision } from "../../../../records/types/vision.record.ts";

const TheBusiness = { of: BUSINESS, words: "the business" };
/** The one vision three of these elements act on: establish it, define it, communicate it. */
const TheVision = objectOf(VisionTemplate, TheBusiness, {
  end_state: { record: Vision, writer: E1_1_4_1 },
  horizon: { record: Vision, writer: E1_1_4_1 },
  grounds: { record: ValidationProblem },
  progress: { record: Goal },
  settled_by: { decision: fromParent.VisionDecision },
});
const VentureGoal = owed("venture-goal", "record-type", "the Strategy view names it as an input beside its own goal output; no record type of that name exists");
const VentureGoalChanged = owed("venture-goal-changed", "trigger", "an event with no module yet", "the goal of the business changes");

// APQC PCF 8.0, element 10020, name: "Establish strategic vision"
// APQC PCF 8.0, element 10020, definition: "Establishing the organization's long-term vision as a strategic positioning and engagement of stakeholders. Institute the vision by creating strategic orientations of all stakeholders. Understand the strategy development frameworks in this context."
// Ours, printed from the slots below, name: "Establish the vision of the business"
// Ours, printed from the slots below, definition: "Establish the vision of the business, so that anyone who chooses for the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the vision record that activity 1.1.4.1 writes. The date it is meant for is stated by the vision record that activity 1.1.4.1 writes. Why this end was chosen is stated by the validation problem record. How it is seen to come closer is the goal record. It is settled, and changed, only by the vision decision. It starts when the intake of a new business is finished or the goal of the business changes. It reads the venture goal, validation problem, constraints, goal, people and stakeholder list records. It is held to the venture phase and decision rights records. The strategy agent performs it. It writes the vision, stakeholder profile and request records. It compiles alignment map."
export const e1_1_4: Element = {
  id: "1.1.4", level: 3, parent: E1_1,
  pcf_id: 10020,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(TheVision, TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Vision, type: "stored", place: "inside" },
    { record: fromParent.StakeholderProfile, type: "stored", place: "inside" },
    { record: AlignmentMap, type: "compiled", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: VentureGoal, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: StakeholderList, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: fromParent.VenturePhase, source: BUSINESS }, { ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: fromParent.StrategyAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: fromParent.IntakeFinished }, { kind: "event", ref: VentureGoalChanged }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to let anyone who chooses for the business tell which choice brings the end it is meant to reach closer", TEMPLATE_DRAFT),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
