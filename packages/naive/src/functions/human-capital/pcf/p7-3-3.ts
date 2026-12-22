// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_3, E7_3_3, E7_3_3_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PerformanceReview } from "../../metamodel/owed-records.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { DevelopmentNeedNamed, SuccessorNamed } from "../../metamodel/owed-triggers.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Skill } from "../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";

// APQC PCF 8.0, element 10472, name: "Manage employee career development"
// APQC PCF 8.0, element 10472, definition: "Establishing employee development guidelines. Lay out career paths and plans for individual employees. Manage the development of their skills to enhance their skills, ability, and knowledge."
export const e7_3_3: Element = {
  id: "7.3.3", level: 3, parent: E7_3,
  pcf_id: 10472,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.6), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: PerformanceReview, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: DevelopmentNeedNamed },
    { kind: "event", ref: SuccessorNamed },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance their skills , ability , and knowledge", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10487, name: "Define employee development guidelines"
// APQC PCF 8.0, element 10487, definition: "Outlining the guidelines for development of employees. Design development policies and procedures to identify areas of growth for employees, either in their current position or in preparation for future roles. Include topics related to knowledge and skill development."
export const e7_3_3_1: Element = {
  id: "7.3.3.1", level: 4, parent: E7_3_3,
  pcf_id: 10487,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Budget, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_3_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10488, name: "Develop employee career plans and career paths"
// APQC PCF 8.0, element 10488, definition: "Designing a future career path for the employees that encourages them to explore and gather information."
export const e7_3_3_2: Element = {
  id: "7.3.3.2", level: 4, parent: E7_3_3,
  pcf_id: 10488,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: PerformanceReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17051, name: "Manage employee skill and competency development"
// APQC PCF 8.0, element 17051, definition: "Administering the development of employee skills. Conduct training, coaching and mentoring, job-rotation and cross training, lateral moves, etc. Maintain records of employee skills and competencies."
export const e7_3_3_3: Element = {
  id: "7.3.3.3", level: 4, parent: E7_3_3,
  pcf_id: 17051,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
    { record: PerformanceReview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21701, name: "Establish succession plans"
// APQC PCF 8.0, element 21701, definition: "Establishing plans to ensure continuity in critical roles by identifying potential successors and preparing them for future leadership or specialist positions."
export const e7_3_3_4: Element = {
  id: "7.3.3.4", level: 4, parent: E7_3_3,
  pcf_id: 21701,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure continuity in critical roles by identifying potential successors", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21702, name: "Identify critical roles"
// APQC PCF 8.0, element 21702, definition: "Determining roles that are essential to organizational performance or continuity and that require succession planning."
export const e7_3_3_4_1: Element = {
  id: "7.3.3.4.1", level: 5, parent: E7_3_3_4,
  pcf_id: 21702,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: TeamPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21703, name: "Select potential successors"
// APQC PCF 8.0, element 21703, definition: "Identifying and selecting employees with the potential to assume critical roles based on defined criteria and future capability requirements."
export const e7_3_3_4_2: Element = {
  id: "7.3.3.4.2", level: 5, parent: E7_3_3_4,
  pcf_id: 21703,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21704, name: "Develop and implement individual succession plans"
// APQC PCF 8.0, element 21704, definition: "Creating and executing development plans for identified successors to prepare them for future roles through targeted learning and experience opportunities."
export const e7_3_3_4_3: Element = {
  id: "7.3.3.4.3", level: 5, parent: E7_3_3_4,
  pcf_id: 21704,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21705, name: "Review and update succession plans"
// APQC PCF 8.0, element 21705, definition: "Reviewing succession plans on a regular basis and updating them to reflect changes in roles, talent, organizational priorities, and performance outcomes."
export const e7_3_3_4_4: Element = {
  id: "7.3.3.4.4", level: 5, parent: E7_3_3_4,
  pcf_id: 21705,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reflect changes in roles , talent , organizational priorities , and performance outcomes", DEFINITION_CUE, 0.82),
  arrows: hole("not derived yet"),
};
