// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_2, E8_2_3, E8_2_5, E8_3_8, E8_5_5, E8_6_2, E8_6_5, E8_7_7 } from "./handles.ts";
import { E10_2_4, E10_3_2, E10_3_3 } from "../../assets/pcf/handles.ts";
import { E13_6_4 } from "../../capabilities/pcf/handles.ts";
import { E12_4_4 } from "../../external-relationships/pcf/handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { PolicyExceptionRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { ArchitectureExceptionRequested, TechnologyStrategyDecided } from "../../metamodel/owed-triggers.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20668, name: "Define and maintain enterprise architecture"
// APQC PCF 8.0, element 20668, definition: "Outlining and maintaining the organization's IT architecture. Establish the IT architecture definition and framework. Ensure the relevance of IT. Create and confirm the approach for IT maintenance. Create rules and regulations to guide IT architecture. Authenticate and finalize all IT related research and innovation that takes place within the organization."
export const e8_2_3: Element = {
  id: "8.2.3", level: 3, parent: E8_2,
  pcf_id: 20668,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: ArchitecturePrinciple, type: "stored", place: "inside" },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: TechnologyStrategyDecided },
    { kind: "request", ref: ArchitectureExceptionRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to guide IT architecture", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: proposed([{"to":E8_5_5,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_6_5,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_6_2,"kind":"control"},{"to":E10_3_2,"kind":"control"},{"to":E12_4_4,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 20670, name: "Create and publish enterprise architecture principles"
// APQC PCF 8.0, element 20670, definition: "Creating and publishing high level statements of the fundamental values (principles) based on the organization's objectives that guide Information Technology decision-making and activities, and are the foundation for enterprise architecture."
export const e8_2_3_1: Element = {
  id: "8.2.3.1", level: 4, parent: E8_2_3,
  pcf_id: 20670,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20671, name: "Establish and operate enterprise architecture governance"
// APQC PCF 8.0, element 20671, definition: "Establishing and operating a structure by which an enterprise defines appropriate strategies and ensures development alignment with those strategies. Create and establish the rules, regulations, policies, and standards that will govern the individual components of the IT architecture, as well as the architecture in its entirety."
export const e8_2_3_2: Element = {
  id: "8.2.3.2", level: 4, parent: E8_2_3,
  pcf_id: 20671,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PolicyExceptionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20672, name: "Research technologies to innovate IT services and solutions"
// APQC PCF 8.0, element 20672, definition: "Systematically investigating and studying materials and sources relevant to the IT function. Reach meaningful insights and conclusions in the form of new ideas and innovation for delivering IT services and solutions."
export const e8_2_3_3: Element = {
  id: "8.2.3.3", level: 4, parent: E8_2_3,
  pcf_id: 20672,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("research", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ArchitecturePrinciple, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20673, name: "Provide input to definition and prioritization of IT projects"
// APQC PCF 8.0, element 20673, definition: "Analyze the value driven through IT projects and redefine and/or reprioritize. Evaluate planning, organizing, and implementation of IT projects based on research outcomes and business objectives."
export const e8_2_3_4: Element = {
  id: "8.2.3.4", level: 4, parent: E8_2_3,
  pcf_id: 20673,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("it gives evidence to the evaluation of proposed IT investment projects in Manage IT portfolio strategy, and makes neither a principle nor an exception request"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
