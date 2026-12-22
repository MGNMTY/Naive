// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13, E13_1, E13_1_3, E13_1_3_2, E13_1_5 } from "./handles.ts";
import { E8_2_1 } from "../../it/pcf/handles.ts";
import { E3_5_4, E3_5_6 } from "../../marketing-and-sales/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { GovernanceApproachDecision } from "../../metamodel/owed-decisions.ts";
import { QualityPlan } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { FrameworkAmendmentAccepted, ProcessAdopted, ProcessRevisionRequested } from "../../metamodel/owed-triggers.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../records/types/element-retirement.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Process } from "../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16387, name: "Define processes"
// APQC PCF 8.0, element 16387, definition: "Outlining and establishing the business processes of the organization. Scope, analyze, map, and publish processes for the employees who may require it."
export const e13_1_3: Element = {
  id: "13.1.3", level: 3, parent: E13_1,
  pcf_id: 16387,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: GovernanceApproachDecision, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProcessAdopted },
    { kind: "event", ref: FrameworkAmendmentAccepted },
    { kind: "request", ref: ProcessRevisionRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E4_3_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E3_5_6,"kind":"control"},{"to":E8_2_1,"kind":"input"},{"to":E13_1_5,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 16388, name: "Scope processes"
// APQC PCF 8.0, element 16388, definition: "Defining the extent and limits of business processes. Define the range and diversity of all the set of activities and tasks that, once completed, will accomplish an organizational goal."
export const e13_1_3_1: Element = {
  id: "13.1.3.1", level: 4, parent: E13_1_3,
  pcf_id: 16388,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.37), content: proposed("scope", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: GovernanceApproachDecision, source: E13_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16389, name: "Analyze processes"
// APQC PCF 8.0, element 16389, definition: "Assessing and examining the set of activities and tasks that, once completed, will accomplish an organizational goal. Create a business process model that captures how a business process works and how individuals from different groups work together to achieve a business goal."
export const e13_1_3_2: Element = {
  id: "13.1.3.2", level: 4, parent: E13_1_3,
  pcf_id: 16389,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve a business goal", DEFINITION_CUE, 0.94, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20140, name: "Identify published best practices"
// APQC PCF 8.0, element 20140, definition: "Realizing those practices and procedures that are the most effective to the success of the business and making that information available."
export const e13_1_3_2_1: Element = {
  id: "13.1.3.2.1", level: 5, parent: E13_1_3_2,
  pcf_id: 20140,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.57), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21452, name: "Identify and denote process control points"
// APQC PCF 8.0, element 21452, definition: "Establishment of a \"checkpoint\" in a process that prevents the process from continuing unless all requirements are satisfied."
export const e13_1_3_3: Element = {
  id: "13.1.3.3", level: 4, parent: E13_1_3,
  pcf_id: 21452,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: QualityPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16390, name: "Model and document processes"
// APQC PCF 8.0, element 16390, definition: "Defining what a business entity does, who is responsible, to what standard a business process should be completed, and how the success of a business process can be determined. Identify processes, gather information gathering, interview participants, map processes, and perform analysis."
export const e13_1_3_4: Element = {
  id: "13.1.3.4", level: 4, parent: E13_1_3,
  pcf_id: 16390,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("model", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16391, name: "Publish processes"
// APQC PCF 8.0, element 16391, definition: "Disclosing the information available on business processes. Ensure the availability of the information regarding the business processes to all process team members, business stakeholders, and process owners. Use BPM software, as well as business process diagrams and documents that help depict the required information."
export const e13_1_3_5: Element = {
  id: "13.1.3.5", level: 4, parent: E13_1_3,
  pcf_id: 16391,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.37), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: Process, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_1_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
