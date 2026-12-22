// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_5, E8_5_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { ArchitectureConformanceComputation } from "../../metamodel/owed-computations.ts";
import { SolutionArchitectureDecision } from "../../metamodel/owed-decisions.ts";
import { ArchitectureConformance } from "../../metamodel/owed-records.ts";
import { PolicyExceptionRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { SolutionChanged, SolutionDesigned } from "../../metamodel/owed-triggers.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../records/types/instruction-file.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { VentureDataModel } from "../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20799, name: "Develop and manage service/solution architecture"
// APQC PCF 8.0, element 20799, definition: "Creating the architecture for the IT services and solutions. Assess architecture and business constraints in order to understand integration requirements. Promote existing architecture. Manage exceptions."
export const e8_5_3: Element = {
  id: "8.5.3", level: 3, parent: E8_5,
  pcf_id: 20799,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SolutionArchitectureDecision, type: "stored", place: "inside" },
    { record: Connection, type: "stored", place: "inside" },
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: ArchitectureConformance, type: "computed", place: "inside", by: ArchitectureConformanceComputation },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SolutionDesigned },
    { kind: "event", ref: SolutionChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("understand integration requirements", DEFINITION_CUE, 0.78, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20800, name: "Assess IT application and infrastructure architecture constraints"
// APQC PCF 8.0, element 20800, definition: "Assessing limitations in IT application and infrastructure architecture that may hinder expected performance."
export const e8_5_3_1: Element = {
  id: "8.5.3.1", level: 4, parent: E8_5_3,
  pcf_id: 20800,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: ConfigurationItem, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20801, name: "Assess business constraints on IT service/solution"
// APQC PCF 8.0, element 20801, definition: "Evaluate business limitations that may hinder IT service/solution performance."
export const e8_5_3_2: Element = {
  id: "8.5.3.2", level: 4, parent: E8_5_3,
  pcf_id: 20801,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Constraints, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20802, name: "Determine IT component integration requirements"
// APQC PCF 8.0, element 20802, definition: "Determining the requirements to integrate IT components such as hardware, software, database, telecommunication, and network."
export const e8_5_3_3: Element = {
  id: "8.5.3.3", level: 4, parent: E8_5_3,
  pcf_id: 20802,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.49), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20803, name: "Identify opportunities for IT component reuse"
// APQC PCF 8.0, element 20803, definition: "Identification of opportunities for reusing IT components so that they can be cost-effective and efficient."
export const e8_5_3_4: Element = {
  id: "8.5.3.4", level: 4, parent: E8_5_3,
  pcf_id: 20803,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Requirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20804, name: "Promote adoption of existing service/solution architecture"
// APQC PCF 8.0, element 20804, definition: "Encouraging acceptance of existing IT service/solution architecture in the organization."
export const e8_5_3_5: Element = {
  id: "8.5.3.5", level: 4, parent: E8_5_3,
  pcf_id: 20804,
  verb: { generic: hole("not derived yet"), content: proposed("promote", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20805, name: "Develop and maintain service/solution architectures"
// APQC PCF 8.0, element 20805, definition: "Creating and maintaining a services and solutions architecture over a network that can be revised as needed or even eliminated in case of inefficiencies."
export const e8_5_3_6: Element = {
  id: "8.5.3.6", level: 4, parent: E8_5_3,
  pcf_id: 20805,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SolutionArchitectureDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: Product, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Budget, place: "inside" },
    { record: VentureDataModel, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20806, name: "Assess IT service/solution architecture conformance"
// APQC PCF 8.0, element 20806, definition: "Assessing functional compliance of the IT service/solution architecture. Safeguard compliance with guidelines for the architecture."
export const e8_5_3_7: Element = {
  id: "8.5.3.7", level: 4, parent: E8_5_3,
  pcf_id: 20806,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.52), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: ArchitectureConformance, type: "computed", place: "inside", by: ArchitectureConformanceComputation },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: SolutionArchitectureDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20807, name: "Manage architectural exceptions"
// APQC PCF 8.0, element 20807, definition: "Identifying and resolving any architectural exceptions. Address the internal inquiries related to architecture that cannot be addressed immediately. Research inquiries that require the need of exceptional methods."
export const e8_5_3_8: Element = {
  id: "8.5.3.8", level: 4, parent: E8_5_3,
  pcf_id: 20807,
  verb: { generic: hole("not derived yet"), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PolicyExceptionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ArchitectureConformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
