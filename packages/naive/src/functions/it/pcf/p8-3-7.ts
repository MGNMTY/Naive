// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E8_3, E8_3_7 } from "./handles.ts";
import { E13_7_3 } from "../../capabilities/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ChangeControlConformanceComputation } from "../../metamodel/owed-computations.ts";
import { ChangeControlConformance } from "../../metamodel/owed-records.ts";
import { ContinuityPlanRequest, TrainingRequest } from "../../metamodel/owed-requests.ts";
import { ItAgent } from "../../metamodel/owed-roles.ts";
import { ContinuityExerciseDue, ReleaseDeployed } from "../../metamodel/owed-triggers.ts";
import { ChangeRequest } from "../../../records/types/change-request.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../records/types/continuity-plan.record.ts";
import { SoftwareRelease } from "../../../records/types/software-release.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 20749, name: "Develop and execute IT resilience and continuity operations"
// APQC PCF 8.0, element 20749, definition: "Create and execute a process to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat in IT. Maintain continuous IT operations to protect employees, assets, and overall brand equity."
export const e8_3_7: Element = {
  id: "8.3.7", level: 3, parent: E8_3,
  pcf_id: 20749,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ChangeControlConformance, type: "computed", place: "inside", by: ChangeControlConformanceComputation },
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReleaseDeployed },
    { kind: "schedule", ref: ContinuityExerciseDue },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to protect employees , assets , and overall brand equity", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20750, name: "Conduct IT resilience improvement projects"
// APQC PCF 8.0, element 20750, definition: "Conducting projects to improve the strategy and process for rapidly adapting to any threat in IT."
export const e8_3_7_1: Element = {
  id: "8.3.7.1", level: 4, parent: E8_3_7,
  pcf_id: 20750,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the design proposes resilience improvements as IT projects through Optimize IT resource allocation (8.2.2); no output of this process holds a project"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: ChangeControlConformance, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve the strategy and process for rapidly adapting to any threat in IT", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20751, name: "Develop, document, and maintain IT business continuity planning"
// APQC PCF 8.0, element 20751, definition: "Develop, document, and maintain plans to ensure uninterrupted operations of critical IT services (for example, ransomware recovery). Determine resources such as specialized personnel, equipment, support infrastructure, third-party access, legal and financial aspects."
export const e8_3_7_2: Element = {
  id: "8.3.7.2", level: 4, parent: E8_3_7,
  pcf_id: 20751,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure uninterrupted operations of critical IT services ( for example", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20752, name: "Implement and enforce change control procedures"
// APQC PCF 8.0, element 20752, definition: "Implement and enforce procedures and policies in order to control changes in IT services and solutions. Manage changes in a rational and predictable manner for optimum resource utilization."
export const e8_3_7_3: Element = {
  id: "8.3.7.3", level: 4, parent: E8_3_7,
  pcf_id: 20752,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ChangeControlConformance, type: "computed", place: "inside", by: ChangeControlConformanceComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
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

// APQC PCF 8.0, element 20753, name: "Execute recurring IT service provider business continuity"
// APQC PCF 8.0, element 20753, definition: "Review and implement resources (including external parties) necessary to support uninterrupted operations of critical IT services."
export const e8_3_7_4: Element = {
  id: "8.3.7.4", level: 4, parent: E8_3_7,
  pcf_id: 20753,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.56), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support uninterrupted operations of critical IT services", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20754, name: "Provide IT resilience training"
// APQC PCF 8.0, element 20754, definition: "Conduct and manage employee training programs on IT resilience so that prospective risks can be avoided."
export const e8_3_7_5: Element = {
  id: "8.3.7.5", level: 4, parent: E8_3_7,
  pcf_id: 20754,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: TrainingRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ContinuityPlan, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20755, name: "Execute recurring IT business operations continuity"
// APQC PCF 8.0, element 20755, definition: "Implement regular resources supporting uninterrupted operations of critical IT services."
export const e8_3_7_6: Element = {
  id: "8.3.7.6", level: 4, parent: E8_3_7,
  pcf_id: 20755,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.53), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ContinuityPlanRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ContinuityPlan, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
