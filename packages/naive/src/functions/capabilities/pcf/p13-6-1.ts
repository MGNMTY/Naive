// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E3_3_9 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E8_6_4 } from "../../it/pcf/handles.ts";
import { E10_2_4, E10_3_3 } from "../../assets/pcf/handles.ts";
import { E12_5_4 } from "../../external-relationships/pcf/handles.ts";
import { E13_3_4, E13_4_3, E13_5_3, E13_6, E13_6_1, E13_6_2, E13_6_4, E13_6_5, E13_6_6, E13_6_7, E13_8_4 } from "./handles.ts";
import { owed } from "../../../records/record-type.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21647, name: "Define content management strategy"
// APQC PCF 8.0, element 21647, definition: "Establishing a foundational plan that guides how an organization manages its content through the content lifecycle. Outlining the strategy for organizing, delivering, and facilitating access to enterprise content."
export const e13_6_1: Element = {
  id: "13.6.1", level: 3, parent: E13_6,
  pcf_id: 21647,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_5,"kind":"control"},{"to":E3_3_9,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E13_3_4,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E13_8_4,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E12_5_4,"kind":"control"},{"to":E13_5_3,"kind":"control"},{"to":E13_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 21648, name: "Establish content management objectives"
// APQC PCF 8.0, element 21648, definition: "Establishing objectives for content management that enhance the organization and accessibility of enterprise content. Objectives can include curation, findability, consistency, user-centric design, lifecycle management, governance and roles, quality assurance, and measurement and evaluation."
export const e13_6_1_1: Element = {
  id: "13.6.1.1", level: 4, parent: E13_6_1,
  pcf_id: 21648,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21649, name: "Develop content management governance model"
// APQC PCF 8.0, element 21649, definition: "Establishing a structured framework with roles and responsibilities to oversee and guide content management practices within an organization to ensure content is managed consistently, remains high-quality, meets the needs of users, and enhances the overall content management strategy."
export const e13_6_1_2: Element = {
  id: "13.6.1.2", level: 4, parent: E13_6_1,
  pcf_id: 21649,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure content is managed consistently", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21650, name: "Develop content management funding models"
// APQC PCF 8.0, element 21650, definition: "Defining funding approaches for content management activities, capabilities, and infrastructure to support sustainable operations, investment prioritization, and alignment with organizational objectives."
export const e13_6_1_3: Element = {
  id: "13.6.1.3", level: 4, parent: E13_6_1,
  pcf_id: 21650,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support sustainable operations", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21651, name: "Develop core content management methodologies"
// APQC PCF 8.0, element 21651, definition: "Identifying and implementing content management methodologies to effectively store, deliver, and facilitate access to enterprise content. Core methodologies may include prioritization of critical or high-value content, findability to ensure ease of locating relevant content, content lifecycle management, standardization of content creation, review and access, collaboration, and technology integration."
export const e13_6_1_4: Element = {
  id: "13.6.1.4", level: 4, parent: E13_6_1,
  pcf_id: 21651,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to effectively store , deliver , and facilitate access to enterprise content", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21652, name: "Assess content management IT needs and engage IT function"
// APQC PCF 8.0, element 21652, definition: "Assessing technology requirements for content management and collaborating with the IT function to align systems, integration, security, and support with content management needs. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
export const e13_6_1_5: Element = {
  id: "13.6.1.5", level: 4, parent: E13_6_1,
  pcf_id: 21652,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

// APQC PCF 8.0, element 21653, name: "Develop content management training and communication plans"
// APQC PCF 8.0, element 21653, definition: "Developing training, change and communication plans to support the organization's content management practices. Define target audiences, required competencies, learning objectives, and delivery methods to ensure consistent understanding and adoption of content standards, tools, and workflows. Create communication strategies to promote awareness of content governance, reinforce expectations, and inform stakeholders of process updates, system changes, and best practices. Coordinate with internal partners to design training materials, schedule learning sessions, and disseminate communications that enable effective and compliant content creation, storage, use, and lifecycle management. Monitor participation, evaluate effectiveness, and continuously improve based on feedback and evolving organizational needs."
export const e13_6_1_6: Element = {
  id: "13.6.1.6", level: 4, parent: E13_6_1,
  pcf_id: 21653,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: owed("feedback", "record-type", "a phrase of APQC's definition, not a record type", "feedback"), "place":"inside"}], DEFINITION_CUE, 0.93, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure consistent understanding", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21655, name: "Develop strategic measures and indicators for content management"
// APQC PCF 8.0, element 21655, definition: "Defining and implementing performance measures to assess the effectiveness and strategic value of content management practices. Align indicators with organizational goals, governance requirements, and user needs. Specify data sources, measurement methods, and reporting cadences to provide reliable insight into content quality, accessibility, utilization, and lifecycle compliance. Collaborate with stakeholders to validate metric definitions, integrate measures into dashboards, and set expectations for monitoring and improvement. Periodically review and refine measures in response to changing priorities and requirements."
export const e13_6_1_7: Element = {
  id: "13.6.1.7", level: 4, parent: E13_6_1,
  pcf_id: 21655,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide reliable insight into content quality , accessibility , utilization , and lifecycle compliance", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21711, name: "Manage content intelligence and insights"
// APQC PCF 8.0, element 21711, definition: "Monitor and analyze content ecosystem performance to understand search behavior, user intent, knowledge gaps, content effectiveness, and content lifecycle health. Use content usage patterns and derived insights to identify emerging needs, anticipate gaps, recommend updates or new content, and continuously optimize the relevance, quality, and accessibility of the content ecosystem. This includes leveraging all forms of new and evolving technology such as artificial intelligence (AI)"
export const e13_6_1_8: Element = {
  id: "13.6.1.8", level: 4, parent: E13_6_1,
  pcf_id: 21711,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.65), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to understand search behavior", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
