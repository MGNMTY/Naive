// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_6, E8_6_2 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ImplementationCommunicationsDocument } from "../../metamodel/owed-documents.ts";
import { TrainingRequest } from "../../metamodel/owed-requests.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { ChangeRaised } from "../../metamodel/owed-triggers.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20832, name: "Plan service and solution implementation"
// APQC PCF 8.0, element 20832, definition: "Strategizing and executing changes in IT solutions and services. Create a plan for deploying the changes. Communicate with stakeholders about the changes. Administer and implement the changes. Train the resources who will be affected by these changes. Install changes and verify their effect."
export const e8_6_2: Element = {
  id: "8.6.2", level: 3, parent: E8_6,
  pcf_id: 20832,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ChangeRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: ImplementationCommunicationsDocument, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: ChangeRaised }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20833, name: "Assess IT deployment risk"
// APQC PCF 8.0, element 20833, definition: "Accessing threats and potential failures related to the deployment of IT services/solutions."
export const e8_6_2_1: Element = {
  id: "8.6.2.1", level: 4, parent: E8_6_2,
  pcf_id: 20833,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20834, name: "Define implementation schedule and roll-out sequence"
// APQC PCF 8.0, element 20834, definition: "Defining the schedule for implementation of change. Plan and carry out a process or procedure to implement the predefined changes."
export const e8_6_2_2: Element = {
  id: "8.6.2.2", level: 4, parent: E8_6_2,
  pcf_id: 20834,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Service, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20835, name: "Determine implementation requirements"
// APQC PCF 8.0, element 20835, definition: "Determine requirements for implementation of IT deployment. Carry out a pre- implementation audit to assess the impact and use case. Gauge the possible vulnerabilities and impact the business operations during and after the implementation."
export const e8_6_2_3: Element = {
  id: "8.6.2.3", level: 4, parent: E8_6_2,
  pcf_id: 20835,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess the impact and use case", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20836, name: "Plan and align user testing and resources"
// APQC PCF 8.0, element 20836, definition: "Plan methodologies and align resources for user testing of IT deployment."
export const e8_6_2_4: Element = {
  id: "8.6.2.4", level: 4, parent: E8_6_2,
  pcf_id: 20836,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20837, name: "Develop IT training"
// APQC PCF 8.0, element 20837, definition: "Create and manage employee training programs by considering the need and availability of these programs. Manage all aspects related to the training programs."
export const e8_6_2_5: Element = {
  id: "8.6.2.5", level: 4, parent: E8_6_2,
  pcf_id: 20837,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20838, name: "Create implementation communications"
// APQC PCF 8.0, element 20838, definition: "Coordinating change implementation in IT services and solutions communications with employees and stakeholders."
export const e8_6_2_6: Element = {
  id: "8.6.2.6", level: 4, parent: E8_6_2,
  pcf_id: 20838,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ImplementationCommunicationsDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: Product, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20839, name: "Manage IT roll-back procedures"
// APQC PCF 8.0, element 20839, definition: "Managing procedures to return to initial pre-deployment stage or previous state from current environment."
export const e8_6_2_7: Element = {
  id: "8.6.2.7", level: 4, parent: E8_6_2,
  pcf_id: 20839,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
