// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_6, E8_6_5 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { CommunicationsRequest, TrainingRequest } from "../../metamodel/owed-requests.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { ReleaseVerified } from "../../metamodel/owed-triggers.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20858, name: "Perform service and solution rollout"
// APQC PCF 8.0, element 20858, definition: "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."
export const e8_6_5: Element = {
  id: "8.6.5", level: 3, parent: E8_6,
  pcf_id: 20858,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SoftwareRelease, type: "stored", place: "inside" },
    { record: CommunicationsRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ReleaseVerified }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20859, name: "Conduct IT training"
// APQC PCF 8.0, element 20859, definition: "Preparing users for changes in IT solutions. Conduct training sessions and engagement activities to familiarize users with the new changes. Implementing the programs for training IT employees."
export const e8_6_5_1: Element = {
  id: "8.6.5.1", level: 4, parent: E8_6_5,
  pcf_id: 20859,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("train", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to familiarize users with the new changes", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20860, name: "Prepare and distribute service/solution communications"
// APQC PCF 8.0, element 20860, definition: "Coordinating communications regarding the changes in IT services and solutions with employees in the organization."
export const e8_6_5_2: Element = {
  id: "8.6.5.2", level: 4, parent: E8_6_5,
  pcf_id: 20860,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: CommunicationsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20861, name: "Support organizational changes"
// APQC PCF 8.0, element 20861, definition: "Creating a strategy for providing support for organizational changes. Providing support to users of IT services and solutions."
export const e8_6_5_3: Element = {
  id: "8.6.5.3", level: 4, parent: E8_6_5,
  pcf_id: 20861,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the design says requests to Human capital for organizational changes, and the process lists only the training and communications requests"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20862, name: "Execute rollout plans"
// APQC PCF 8.0, element 20862, definition: "Executing a plan for introducing the IT services and solutions to the organization's end user base."
export const e8_6_5_4: Element = {
  id: "8.6.5.4", level: 4, parent: E8_6_5,
  pcf_id: 20862,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20863, name: "Provide rollout support"
// APQC PCF 8.0, element 20863, definition: "Establishing services for providing support to users of IT services and solutions for rollout. Define the plethora of services by which the organization assists users of technology products."
export const e8_6_5_5: Element = {
  id: "8.6.5.5", level: 4, parent: E8_6_5,
  pcf_id: 20863,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportPolicy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20864, name: "Manage rollout support capabilities"
// APQC PCF 8.0, element 20864, definition: "Managing the necessary skills and competencies required to efficiently provide IT resolution for rollout through the support structure. Identify the gaps and needs in support structure."
export const e8_6_5_6: Element = {
  id: "8.6.5.6", level: 4, parent: E8_6_5,
  pcf_id: 20864,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20865, name: "Monitor and record rollout issues"
// APQC PCF 8.0, element 20865, definition: "Track and record any issues being faced due to rollout. Define methodology of assessment for measuring and monitoring issues."
export const e8_6_5_7: Element = {
  id: "8.6.5.7", level: 4, parent: E8_6_5,
  pcf_id: 20865,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.47), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SoftwareRelease, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
