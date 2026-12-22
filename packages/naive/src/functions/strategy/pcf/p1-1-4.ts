// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1, E1_1_4, E1_1_4_1, E1_1_4_2 } from "./handles.ts";
import { E3_5_2, E3_5_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, DEFINITION_CUE, PAIRWISE_ARROWS, PROGRAM_SLOTS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { StakeholderTemplate, VisionTemplate } from "../../metamodel/head-nouns.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { fromParent } from "./p1-1.ts";

// The things this process names that have no module of their own yet: each is owed, with its kind and the reason.
const VentureGoal = owed("venture-goal", "record-type", "the Strategy view names it as an input beside its own goal output; no record type of that name exists");
const StakeholderList = owed("stakeholder-list", "computation", "the computed union of the stakeholder classes (decided 2026-12-15); its computation module is not built");
const AlignmentMap = owed("alignment-map", "document-kind", "compiled from the stakeholder profiles; no document kind module exists");
const Relationship = owed("relationship", "record-type", "the relationships view (C3) keeps one for each party in each role; its schema is not built");
const StakeholderAnalysis = owed("stakeholder-analysis", "record-type", "no record type says for the whole business what a party stands to gain or lose, how much it can do and what the business owes it; the project stakeholder register says all three for one project");
const StakeholderAlignment = owed("stakeholder-alignment", "computation", "worked out from the evidence of each relationship against the stakeholder profile (C3, decided 2026-12-15); its computation module is not built");
const VentureGoalChanged = owed("venture-goal-changed", "trigger", "an event with no module yet", "the goal of the business changes");

const TheBusiness = { of: BUSINESS, words: "the business" };
/** The one vision three of these elements act on: establish it, define it, communicate it. */
const TheVision = objectOf(VisionTemplate, TheBusiness, {
  end_state: { record: Vision, writer: E1_1_4_1 },
  horizon: { record: Vision, writer: E1_1_4_1 },
  grounds: { record: ValidationProblem },
  progress: { record: Goal },
  settled_by: { decision: fromParent.VisionDecision },
});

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

// APQC PCF 8.0, element 19949, name: "Define the strategic vision"
// APQC PCF 8.0, element 19949, definition: "Developing goals to define an organization’s vision. Define and document ideas, direction, and activities which enable the organization to reach these goals."
// Ours, printed from the slots below, name: "Define the vision of the business"
// Ours, printed from the slots below, definition: "Define the vision of the business, so that anyone who chooses for the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the vision record that activity 1.1.4.1 writes. The date it is meant for is stated by the vision record that activity 1.1.4.1 writes. Why this end was chosen is stated by the validation problem record. How it is seen to come closer is the goal record. It is settled, and changed, only by the vision decision. It reads the validation problem, constraints, goal and vision records. It writes the vision record."
export const e1_1_4_1: Element = {
  id: "1.1.4.1", level: 4, parent: E1_1_4,
  pcf_id: 19949,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(TheVision, TEMPLATE_DRAFT),
  outputs: proposed([{ record: Vision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ValidationProblem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Vision, place: "inside" },
  ], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reach these goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10035, name: "Align stakeholders around strategic vision"
// APQC PCF 8.0, element 10035, definition: "Orienting those entities, associated with the organization that have a direct bearing on its operations and output, in a way that advances its strategic vision. Map all stakeholders in strategic configurations, within the architectural layout of the marketplace, and position the organization relative to them. (This exercise is undertaken by senior strategy personnel, drawing upon the process Define a business concept and long-term vision [17040].)"
// Ours, printed from the slots below, name: "Align each stakeholder of the business"
// Ours, printed from the slots below, definition: "Align each stakeholder of the business, so that those who can affect the business, or are affected by it, are known and answered in time. The person or organization is stated by the party record. The role it holds is stated by the relationship record and the stakeholder profile record that activity 1.1.4.2 writes. What it stands to gain or lose is stated by the stakeholder analysis record. How much it can do is stated by the stakeholder analysis record. How far it agrees today is stakeholder alignment, which venture 0 computes. What the business owes it is stated by the stakeholder analysis record. It reads the vision, people and stakeholder list records. It writes the stakeholder profile record. It compiles alignment map."
export const e1_1_4_2: Element = {
  id: "1.1.4.2", level: 4, parent: E1_1_4,
  pcf_id: 10035,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StakeholderTemplate, TheBusiness, {
    party: { record: Party },
    role_held: [{ record: Relationship }, { record: fromParent.StakeholderProfile, writer: E1_1_4_2 }],
    interest: { record: StakeholderAnalysis },
    influence: { record: StakeholderAnalysis },
    position: { computed: StakeholderAlignment, from: BUSINESS },
    owed: { record: StakeholderAnalysis },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: fromParent.StakeholderProfile, type: "stored", place: "inside" },
    { record: AlignmentMap, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Vision, place: "inside" },
    { record: People, place: "inside" },
    { record: StakeholderList, place: "inside" },
  ], VIEW_DRAFT),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to know those who can affect the business, or are affected by it, and to answer them in time", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10036, name: "Communicate strategic vision to stakeholders"
// APQC PCF 8.0, element 10036, definition: "Developing and executing communication strategies to convey an alignment plan of all organizational stakeholders, which helps the organization realize its vision. Create custom communication strategies and delivery channels with the objective of orienting stakeholders according to the configuration maps created in the process Align stakeholders around a strategic vision [10035]. Have senior strategy personnel closely collaborate with the communications/marketing team."
// Ours, printed from the slots below, name: "Communicate the vision of the business"
// Ours, printed from the slots below, definition: "Communicate the vision of the business, so that anyone who chooses for the business can tell which choice brings the end it is meant to reach closer. What it means to become is stated by the vision record that activity 1.1.4.1 writes. The date it is meant for is stated by the vision record that activity 1.1.4.1 writes. Why this end was chosen is stated by the validation problem record. How it is seen to come closer is the goal record. It is settled, and changed, only by the vision decision. It reads the vision and request records. It writes the request record."
export const e1_1_4_3: Element = {
  id: "1.1.4.3", level: 4, parent: E1_1_4,
  pcf_id: 10036,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: proposed(TheVision, TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: Vision, place: "inside" }, { record: Request, place: "inside" }], PROGRAM_SLOTS),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to convey an alignment plan of all organizational stakeholders , which helps the organization", DEFINITION_CUE, 0.87),
  arrows: hole("not derived yet"),
};
