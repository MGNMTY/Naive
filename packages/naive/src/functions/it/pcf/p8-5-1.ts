// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E8_5, E8_5_1 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BuildOrBuyDecision } from "../../metamodel/owed-decisions.ts";
import { PolicyExceptionRequest } from "../../metamodel/owed-requests.ts";
import { Founder, ItAgent } from "../../metamodel/owed-roles.ts";
import { BusinessCaseDecided, IntakeFinished, ToolRequested } from "../../metamodel/owed-triggers.ts";
import { ArchitecturePrinciple } from "../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../records/types/instruction-file.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20785, name: "Develop service/solution and integration strategy"
// APQC PCF 8.0, element 20785, definition: "Developing service/solution along with creating a strategy that provides a base for delivering service/solution aligned with overall business needs. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct research within the services/solutions field for development and integration."
export const e8_5_1: Element = {
  id: "8.5.1", level: 3, parent: E8_5,
  pcf_id: 20785,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Connection, type: "stored", place: "inside" },
    { record: InstructionFile, type: "stored", place: "inside" },
    { record: BuildOrBuyDecision, type: "stored", place: "inside" },
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: BusinessCaseDecided },
    { kind: "request", ref: ToolRequested },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20786, name: "Determine IT service/solution development"
// APQC PCF 8.0, element 20786, definition: "Determining the development of IT service/solution. Analyze the pros and cons of IT service/solution and it's methods on the basis of their cost effectiveness and development value."
export const e8_5_1_1: Element = {
  id: "8.5.1.1", level: 4, parent: E8_5_1,
  pcf_id: 20786,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BuildOrBuyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20787, name: "Define IT service/solution development processes/standards"
// APQC PCF 8.0, element 20787, definition: "Establishing the methods and processes as the foundation for developing new IT platforms, components, software, and explore new standards for better IT usage in the organization."
export const e8_5_1_2: Element = {
  id: "8.5.1.2", level: 4, parent: E8_5_1,
  pcf_id: 20787,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: InstructionFile, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20788, name: "Identify, deploy, and support development methodologies and tools"
// APQC PCF 8.0, element 20788, definition: "Identifying and implementing techniques and tools for development based on overall value addition to the IT environment."
export const e8_5_1_3: Element = {
  id: "8.5.1.3", level: 4, parent: E8_5_1,
  pcf_id: 20788,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BuildOrBuyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20789, name: "Establish service component criteria"
// APQC PCF 8.0, element 20789, definition: "Establishing standards for selection of IT service components."
export const e8_5_1_4: Element = {
  id: "8.5.1.4", level: 4, parent: E8_5_1,
  pcf_id: 20789,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: BuildOrBuyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ArchitecturePrinciple, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20790, name: "Understand and select reusable service components"
// APQC PCF 8.0, element 20790, definition: "Understanding and selecting reusable service components so that they can be cost-effective and efficient."
export const e8_5_1_5: Element = {
  id: "8.5.1.5", level: 4, parent: E8_5_1,
  pcf_id: 20790,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: BuildOrBuyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("they can be cost - effective", DEFINITION_CUE, 0.99),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20791, name: "Maintain service component portfolio"
// APQC PCF 8.0, element 20791, definition: "Creating and establishing service component portfolio by defining investments, and activities. Analyze and examine the value of the service component portfolio, and allocate resources towards it."
export const e8_5_1_6: Element = {
  id: "8.5.1.6", level: 4, parent: E8_5_1,
  pcf_id: 20791,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20792, name: "Establish development standards exception governance"
// APQC PCF 8.0, element 20792, definition: "Creating standards and procedures for developing IT services/solutions outside of defined business parameters."
export const e8_5_1_7: Element = {
  id: "8.5.1.7", level: 4, parent: E8_5_1,
  pcf_id: 20792,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: PolicyExceptionRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: InstructionFile, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
