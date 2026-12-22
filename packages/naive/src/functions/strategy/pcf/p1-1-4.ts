// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_1, E1_1_4 } from "./handles.ts";
import { E3_5_2, E3_5_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, DEFINITION_CUE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";
import { Vision } from "../../../records/types/vision.record.ts";
import { owed } from "../../../records/record-type.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { fromParent } from "./p1-1.ts";

// The things this process names that have no module of their own yet: each is owed, with its kind and the reason.
const VentureGoal = owed("venture-goal", "record-type", "the Strategy view names it as an input beside its own goal output; no record type of that name exists");
const StakeholderList = owed("stakeholder-list", "computation", "the computed union of the stakeholder classes (decided 2026-12-15); its computation module is not built");
const AlignmentMap = owed("alignment-map", "document-kind", "compiled from the stakeholder profiles; no document kind module exists");
const CommunicateVision = owed("communicate-vision", "request", "a request kind with no module yet");
const VentureGoalChanged = owed("venture-goal-changed", "trigger", "an event with no module yet", "the goal of the business changes");

// APQC PCF 8.0, element 10020, name: "Establish strategic vision"
// APQC PCF 8.0, element 10020, definition: "Establishing the organization's long-term vision as a strategic positioning and engagement of stakeholders. Institute the vision by creating strategic orientations of all stakeholders. Understand the strategy development frameworks in this context."
export const e1_1_4: Element = {
  id: "1.1.4", level: 3, parent: E1_1,
  pcf_id: 10020,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for vision, so no template can be keyed to it"),
  outputs: proposed([
    { record: Vision, type: "stored", place: "inside" },
    { record: fromParent.StakeholderProfile, type: "stored", place: "inside" },
    { record: AlignmentMap, type: "compiled", place: "inside" },
    { record: CommunicateVision, type: "stored", place: "inside" },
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
  mechanism: proposed({ role: fromParent.StrategyLead, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: fromParent.IntakeFinished }, { kind: "event", ref: VentureGoalChanged }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_2,"kind":"control"},{"to":E3_5_5,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 19949, name: "Define the strategic vision"
// APQC PCF 8.0, element 19949, definition: "Developing goals to define an organization’s vision. Define and document ideas, direction, and activities which enable the organization to reach these goals."
export const e1_1_4_1: Element = {
  id: "1.1.4.1", level: 4, parent: E1_1_4,
  pcf_id: 19949,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for vision, so no template can be keyed to it"),
  outputs: proposed([{ record: Vision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("the view names what the process reads, not what each activity reads, and its program is not written"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reach these goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10035, name: "Align stakeholders around strategic vision"
// APQC PCF 8.0, element 10035, definition: "Orienting those entities, associated with the organization that have a direct bearing on its operations and output, in a way that advances its strategic vision. Map all stakeholders in strategic configurations, within the architectural layout of the marketplace, and position the organization relative to them. (This exercise is undertaken by senior strategy personnel, drawing upon the process Define a business concept and long-term vision [17040].)"
export const e1_1_4_2: Element = {
  id: "1.1.4.2", level: 4, parent: E1_1_4,
  pcf_id: 10035,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for stakeholder, so no template can be keyed to it"),
  outputs: proposed([
    { record: fromParent.StakeholderProfile, type: "stored", place: "inside" },
    { record: AlignmentMap, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: hole("the view names what the process reads, not what each activity reads, and its program is not written"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10036, name: "Communicate strategic vision to stakeholders"
// APQC PCF 8.0, element 10036, definition: "Developing and executing communication strategies to convey an alignment plan of all organizational stakeholders, which helps the organization realize its vision. Create custom communication strategies and delivery channels with the objective of orienting stakeholders according to the configuration maps created in the process Align stakeholders around a strategic vision [10035]. Have senior strategy personnel closely collaborate with the communications/marketing team."
export const e1_1_4_3: Element = {
  id: "1.1.4.3", level: 4, parent: E1_1_4,
  pcf_id: 10036,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("the ontology holds no noun for vision, so no template can be keyed to it"),
  outputs: proposed([{ record: CommunicateVision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("the view names what the process reads, not what each activity reads, and its program is not written"),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to convey an alignment plan of all organizational stakeholders , which helps the organization", DEFINITION_CUE, 0.87),
  arrows: hole("not derived yet"),
};
