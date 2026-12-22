// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_3, E7_3_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { OnboardingProgressComputation } from "../../metamodel/owed-computations.ts";
import { OnboardingProgress } from "../../metamodel/owed-records.ts";
import { ProvisionAccessRequest } from "../../metamodel/owed-requests.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { HireSigned } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Process } from "../../../records/types/process.record.ts";
import { Role } from "../../../records/types/role.record.ts";
import { TrainingPlan } from "../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../records/types/training-record.record.ts";

// APQC PCF 8.0, element 10469, name: "Manage employee onboarding"
// APQC PCF 8.0, element 10469, definition: "Creating and maintaining various employee on-boarding programs typically known as induction programs in order to ensure that the new employees are effectively introduced to the organization and its existing employees. Examine and evaluate the performance of these induction programs. Execute these programs on the ground level."
export const e7_3_1: Element = {
  id: "7.3.1", level: 3, parent: E7_3,
  pcf_id: 10469,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("onboard", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: OnboardingProgress, type: "computed", place: "inside", by: OnboardingProgressComputation },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Role, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Delegation, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: HireSigned }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that the new employees are effectively introduced to the organization", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10474, name: "Develop employee onboarding program"
// APQC PCF 8.0, element 10474, definition: "Creating and maintaining a mechanism through which new employees acquire the necessary knowledge, skills, and behaviors to become effective organizational members and insiders. Conduct formal meetings, lectures, videos, printed materials, and/or computer-based orientations to introduce newcomers to their new jobs and the organization."
export const e7_3_1_1: Element = {
  id: "7.3.1.1", level: 4, parent: E7_3_1,
  pcf_id: 10474,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Role, place: "inside" },
    { record: Policy, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to introduce newcomers to their new jobs and the organization", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17050, name: "Implement employee onboarding program"
// APQC PCF 8.0, element 17050, definition: "Bringing the employee on-boarding program into effect. Implement Develop employee onboarding program [10474]. Conduct training sessions and employee engagement programs."
export const e7_3_1_2: Element = {
  id: "7.3.1.2", level: 4, parent: E7_3_1,
  pcf_id: 17050,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.59), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
    { record: ProvisionAccessRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Delegation, source: E7_3_1 },
    { ref: DecisionRights, source: E7_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11243, name: "Monitor and update employee onboarding program"
// APQC PCF 8.0, element 11243, definition: "Assessing the performance and effectiveness of employee on-boarding program. Examine the performance of on-boarding program through feedback and reviews from the new employees. Create web and written forms. Obtain information through face-to-face discussions."
export const e7_3_1_3: Element = {
  id: "7.3.1.3", level: 4, parent: E7_3_1,
  pcf_id: 11243,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.64), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: OnboardingProgress, type: "computed", place: "inside", by: OnboardingProgressComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TrainingPlan, place: "inside" },
    { record: TrainingRecord, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
