// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13_2, E13_2_3, E13_2_3_1, E13_2_3_3, E13_2_3_4, E13_7_3 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";
import { owed } from "../../../records/record-type.ts";

// APQC PCF 8.0, element 16410, name: "Manage projects"
// APQC PCF 8.0, element 16410, definition: "Establishing the scope of the projects. Create plans for implementing the projects. Initiate projects. Review and report project performance to management. Close projects."
export const e13_2_3: Element = {
  id: "13.2.3", level: 3, parent: E13_2,
  pcf_id: 16410,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 16411, name: "Establish project scope"
// APQC PCF 8.0, element 16411, definition: "Establishing the horizons of business projects. Identify the objectives of the program, along with the resource requirements. Assess the readiness for the project management approach. Identify methodologies for project management. Obtain funding. Develop performance measures and indicators."
export const e13_2_3_1: Element = {
  id: "13.2.3.1", level: 4, parent: E13_2_3,
  pcf_id: 16411,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11117, name: "Identify project requirements and objectives"
// APQC PCF 8.0, element 11117, definition: "Recognizing and defining what the project is ultimately supposed to do. Specify the capabilities, features, or attributes of the project's deliverables, as well as any kind of formal documentation."
export const e13_2_3_1_1: Element = {
  id: "13.2.3.1.1", level: 5, parent: E13_2_3_1,
  pcf_id: 11117,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16412, name: "Identify project resource requirements"
// APQC PCF 8.0, element 16412, definition: "Identifying the prerequisites of business projects. Identify the people with appropriate and applicable skills and competencies. Locate resources such as capital, facilities, equipment, material, and information required to accomplish the objectives of a specific project."
export const e13_2_3_1_2: Element = {
  id: "13.2.3.1.2", level: 5, parent: E13_2_3_1,
  pcf_id: 16412,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.35), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to accomplish the objectives of a specific project", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11118, name: "Assess culture and readiness for project management approach"
// APQC PCF 8.0, element 11118, definition: "Evaluating the culture and readiness of the organizational environment is order to implement the project management approach."
export const e13_2_3_1_3: Element = {
  id: "13.2.3.1.3", level: 5, parent: E13_2_3_1,
  pcf_id: 11118,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11120, name: "Create business case"
// APQC PCF 8.0, element 11120, definition: "Creating a document that includes the current situation, proposed solution, financial analysis, conclusion, etc. Convince the decision maker and investors to approve the project. Obtain funding."
export const e13_2_3_1_4: Element = {
  id: "13.2.3.1.4", level: 5, parent: E13_2_3_1,
  pcf_id: 11120,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11121, name: "Develop project measures and indicators"
// APQC PCF 8.0, element 11121, definition: "Developing procedures and indicators to assess performance of business projects. Design and develop metrics and indicators--such as cost, schedule, resources, risk, and quality--that exhibit the performance of the business projects."
export const e13_2_3_1_5: Element = {
  id: "13.2.3.1.5", level: 5, parent: E13_2_3_1,
  pcf_id: 11121,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess performance of business projects", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21454, name: "Prioritize and select projects for the portfolio"
// APQC PCF 8.0, element 21454, definition: "Stack ranking of projects in the portfolio based upon preestablished criteria."
export const e13_2_3_1_6: Element = {
  id: "13.2.3.1.6", level: 5, parent: E13_2_3_1,
  pcf_id: 21454,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prioritize", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":owed("preestablished-criteria", "control", "a phrase of APQC's definition, not a control", "preestablished criteria"),"source":"APQC definition"}], DEFINITION_CUE, 0.99, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11119, name: "Identify appropriate project management methodologies"
// APQC PCF 8.0, element 11119, definition: "Identifying and implementing the techniques and procedures for managing business projects. Identify the most appropriate models, which are to be employed by the project managers for the purpose of designing, planning, implementing, and achieving project objectives. Examine and assess various project management methodologies such as adaptive project framework, agile development, crystal methods, and feature-driven development."
export const e13_2_3_2: Element = {
  id: "13.2.3.2", level: 4, parent: E13_2_3,
  pcf_id: 11119,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16413, name: "Develop project plans"
// APQC PCF 8.0, element 16413, definition: "Defining the resources and their roles. Identify IT requirements. Create plans for effective training and communication. Design reward approaches. Plan the launch of project. Deploy the project."
export const e13_2_3_3: Element = {
  id: "13.2.3.3", level: 4, parent: E13_2_3,
  pcf_id: 16413,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11123, name: "Define roles and resources"
// APQC PCF 8.0, element 11123, definition: "Outlining the resources and their roles in the business projects."
export const e13_2_3_3_1: Element = {
  id: "13.2.3.3.1", level: 5, parent: E13_2_3_3,
  pcf_id: 11123,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20142, name: "Acquire/secure project resources"
// APQC PCF 8.0, element 20142, definition: "Procuring the necessary resources outlined in Define roles and resources [11123]"
export const e13_2_3_3_2: Element = {
  id: "13.2.3.3.2", level: 5, parent: E13_2_3_3,
  pcf_id: 20142,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.58), content: proposed("acquire", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11124, name: "Identify specific IT requirements"
// APQC PCF 8.0, element 11124, definition: "Determining the IT requirements for specific business projects. Identify the requirements of computers and telecommunications equipment to store, retrieve, transmit, and manipulate data related to the project. Consider factors such as functional requirements, design requirements, project phases, and project schedule."
export const e13_2_3_3_3: Element = {
  id: "13.2.3.3.3", level: 5, parent: E13_2_3_3,
  pcf_id: 11124,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11125, name: "Create training and communication plans"
// APQC PCF 8.0, element 11125, definition: "Designing a plan for equipping the project team with the necessary skills and abilities to fulfill their roles and responsibilities in the project effectively and efficiently. Offer formal training, mentoring, or coaching. Initiate informal conversations. Communicate messages during the project."
export const e13_2_3_3_4: Element = {
  id: "13.2.3.3.4", level: 5, parent: E13_2_3_3,
  pcf_id: 11125,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11127, name: "Design recognition and reward approaches"
// APQC PCF 8.0, element 11127, definition: "Creating a plan for recognizing and rewarding extraordinary performances within the business projects. Use incentives, bonuses, and certificates for recognition and rewarding purposes."
export const e13_2_3_3_5: Element = {
  id: "13.2.3.3.5", level: 5, parent: E13_2_3_3,
  pcf_id: 11127,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11128, name: "Design and plan launch of project"
// APQC PCF 8.0, element 11128, definition: "Creating a plan specifying when to initiate the project and introducing it to the target audience. Clearly define the project team, objectives, timelines, and milestone."
export const e13_2_3_3_6: Element = {
  id: "13.2.3.3.6", level: 5, parent: E13_2_3_3,
  pcf_id: 11128,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11129, name: "Deploy the project"
// APQC PCF 8.0, element 11129, definition: "Putting the project into position by effectively bringing it into action."
export const e13_2_3_3_7: Element = {
  id: "13.2.3.3.7", level: 5, parent: E13_2_3_3,
  pcf_id: 11129,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("deploy", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16414, name: "Execute projects"
// APQC PCF 8.0, element 16414, definition: "Implementing the business projects of the organization. Evaluate the impact of project management. Record and report the status of the project. Manage the project scope. Promote and sustain activities and involvement. Realign and revamp the project management strategy and approach."
export const e13_2_3_4: Element = {
  id: "13.2.3.4", level: 4, parent: E13_2_3,
  pcf_id: 16414,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11131, name: "Evaluate impact of project management (strategy and projects) on measures and outcomes"
// APQC PCF 8.0, element 11131, definition: "Assessing the impact of business project management on the measures and outcomes of the projects. Gauge non-financial measures, frequency of measurement, action plan, etc."
export const e13_2_3_4_1: Element = {
  id: "13.2.3.4.1", level: 5, parent: E13_2_3_4,
  pcf_id: 11131,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16415, name: "Report the status of project"
// APQC PCF 8.0, element 16415, definition: "Recording and documenting the current status and position of the project. Record and report items such as completed tasks, incomplete tasks, planned tasks, and problems faced."
export const e13_2_3_4_2: Element = {
  id: "13.2.3.4.2", level: 5, parent: E13_2_3_4,
  pcf_id: 16415,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16416, name: "Manage project scope"
// APQC PCF 8.0, element 16416, definition: "Determining and documenting a list of specific project goals, deliverables, tasks, costs, and deadlines. Use the scope statement to explain the boundaries of the project. Assign responsibilities for team members. Set up procedures for verifying and approving the completed tasks."
export const e13_2_3_4_3: Element = {
  id: "13.2.3.4.3", level: 5, parent: E13_2_3_4,
  pcf_id: 16416,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to explain the boundaries of the project", DEFINITION_CUE, 0.87, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11132, name: "Promote and sustain activity and involvement"
// APQC PCF 8.0, element 11132, definition: "Encouraging and sustaining the activities and involvement while executing projects. Promote the execution activities of the projects. Encourage employee involvement in project implementation."
export const e13_2_3_4_4: Element = {
  id: "13.2.3.4.4", level: 5, parent: E13_2_3_4,
  pcf_id: 11132,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("promote", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21455, name: "Conduct Project Reviews with Program Managers and other stakeholders"
// APQC PCF 8.0, element 21455, definition: "Hold post project reviews, lessons learned, or After Action Reviews (AARs) at the end of each project to understand what could be improved during future projects."
export const e13_2_3_4_5: Element = {
  id: "13.2.3.4.5", level: 5, parent: E13_2_3_4,
  pcf_id: 21455,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11133, name: "Realign and refresh project management strategy and approaches"
// APQC PCF 8.0, element 11133, definition: "Reorganizing and stimulating the approach and strategy for managing business projects. Make improvements based on the project scope and on findings from Evaluate the impact of project management (strategy and projects) on measures and outcomes [11131]."
export const e13_2_3_4_6: Element = {
  id: "13.2.3.4.6", level: 5, parent: E13_2_3_4,
  pcf_id: 11133,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("realign", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21456, name: "Adjust project plan as needed"
// APQC PCF 8.0, element 21456, definition: "Changes to project plans based upon internal and or external influences on the project. This would include the update to the project plan file, as well as the communication to the team."
export const e13_2_3_4_7: Element = {
  id: "13.2.3.4.7", level: 5, parent: E13_2_3_4,
  pcf_id: 21456,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("adjust", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16417, name: "Review and report project performance"
// APQC PCF 8.0, element 16417, definition: "Measuring the performance of a business project against key performance indicators including the project scope, schedule, quality, cost, and risk criteria. Identify any deviations from the plan. Assess the impact of these deviations on the project, as well as on the overall program. Report results to key stakeholders."
export const e13_2_3_5: Element = {
  id: "13.2.3.5", level: 4, parent: E13_2_3,
  pcf_id: 16417,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.53), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16418, name: "Close projects"
// APQC PCF 8.0, element 16418, definition: "Settling each contract. Close each contract applicable to the project or project phase. Finalize all activities across all of the process groups in order to formally close the project or a project phase."
export const e13_2_3_6: Element = {
  id: "13.2.3.6", level: 4, parent: E13_2_3,
  pcf_id: 16418,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("close", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("formally close the project", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: hole("not derived yet"),
};
