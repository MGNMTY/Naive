// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E2, E2_2, E2_2_3, E2_2_3_1 } from "./handles.ts";
import { E13_2_1, E13_2_3, E13_4_1, E13_8_2 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2, E9_4_1 } from "../../finance/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E1_3_1, E1_3_3 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { TermEngineControl } from "../../metamodel/owed-controls.ts";
import { StakeholderProfile } from "../../metamodel/owed-records.ts";
import { ConsiderBundleRequest, SupportModelRequest } from "../../metamodel/owed-requests.ts";
import { ProductsAgent } from "../../metamodel/owed-roles.ts";
import { CapabilityScoredAboveLine, ObligationChanged, SupportPolicyChanged } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { IndustryAnatomy } from "../../../records/types/industry-anatomy.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { ProductCapability } from "../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { ValidationInterview } from "../../../records/types/validation-interview.record.ts";
import { ValidationProblem } from "../../../records/types/validation-problem.record.ts";

// APQC PCF 8.0, element 19990, name: "Define product/service development requirements"
// APQC PCF 8.0, element 19990, definition: "Encompassing the identification and capture of new product/service requirements or potential improvements to current products/services. Collaborating with members of the supply chain to ensure the feasibility of what is being defined in the requirements. For example, a product with manufacturing requirements that supply chain cannot currently fulfill requires a corporate decision to either upgrade manufacturing capabilities or abandon the new product. Enterprise-level effects and needs must be considered. Depending on the nature of the final product or service, these requirements are often defined as a set of abilities, such as availability or reliability, that influence product development decisions."
export const e2_2_3: Element = {
  id: "2.2.3", level: 3, parent: E2_2,
  pcf_id: 19990,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Requirement, type: "stored", place: "inside" },
    { record: SupportModelRequest, type: "stored", place: "inside" },
    { record: ConsiderBundleRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Obligation, source: E2 },
    { ref: TermEngineControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: CapabilityScoredAboveLine },
    { kind: "event", ref: ObligationChanged },
    { kind: "event", ref: SupportPolicyChanged },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the feasibility of what is being defined in the requirements", DEFINITION_CUE, 0.91, ["grounded"]),
  arrows: proposed([{"to":E13_2_3,"kind":"input"},{"to":E9_4_1,"kind":"input"},{"to":E13_4_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_8_2,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 11331, name: "Define product/service requirements"
// APQC PCF 8.0, element 11331, definition: "Determining requirements related to the creation of the product/service. Explain potential achievements that could be made."
export const e2_2_3_1: Element = {
  id: "2.2.3.1", level: 4, parent: E2_2_3,
  pcf_id: 11331,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3 },
    { ref: TermEngineControl, source: E2_2_3 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19991, name: "Define basic functional requirements"
// APQC PCF 8.0, element 19991, definition: "Determining the operations of functions related to the product/service in the marketing environment."
export const e2_2_3_1_1: Element = {
  id: "2.2.3.1.1", level: 5, parent: E2_2_3_1,
  pcf_id: 19991,
  verb: { generic: hole("not derived yet"), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16808, name: "Derive interoperability requirements for products and services"
// APQC PCF 8.0, element 16808, definition: "Determining the ability of products and services to work together, exchange and use information in a multi-vendor, multi-network, and multi-service environment."
export const e2_2_3_1_2: Element = {
  id: "2.2.3.1.2", level: 5, parent: E2_2_3_1,
  pcf_id: 16808,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.68), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16809, name: "Derive safety requirements for products and services"
// APQC PCF 8.0, element 16809, definition: "Developing safety requirements in line with environmental safety, occupational health and safety, and community health and safety guidelines."
export const e2_2_3_1_3: Element = {
  id: "2.2.3.1.3", level: 5, parent: E2_2_3_1,
  pcf_id: 16809,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Constraints, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3_1 },
    { ref: TermEngineControl, source: E2_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16810, name: "Derive security requirements for products and services"
// APQC PCF 8.0, element 16810, definition: "Implementing security requirements through authentication and encryption of CE device data stream. Utilize security measures such as cryptographic protocols and hardware security (smart cards)."
export const e2_2_3_1_4: Element = {
  id: "2.2.3.1.4", level: 5, parent: E2_2_3_1,
  pcf_id: 16810,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.44), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3_1 },
    { ref: TermEngineControl, source: E2_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16811, name: "Derive regulatory compliance requirements"
// APQC PCF 8.0, element 16811, definition: "Meeting regulatory requirements set forth by such directives as RoHS, WEEE, ELV, and REACH."
export const e2_2_3_1_5: Element = {
  id: "2.2.3.1.5", level: 5, parent: E2_2_3_1,
  pcf_id: 16811,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: Obligation, source: E2_2_3_1 },
    { ref: TermEngineControl, source: E2_2_3_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16812, name: "Derive requirements from industry standards"
// APQC PCF 8.0, element 16812, definition: "Complying with consumer electronic industry standards developed by the Consumer Technology Association (CTA)."
export const e2_2_3_1_6: Element = {
  id: "2.2.3.1.6", level: 5, parent: E2_2_3_1,
  pcf_id: 16812,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19992, name: "Develop user experience requirements"
// APQC PCF 8.0, element 19992, definition: "Identifying and creating steps and tools to develop the user experience."
export const e2_2_3_1_7: Element = {
  id: "2.2.3.1.7", level: 5, parent: E2_2_3_1,
  pcf_id: 19992,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
    { record: ValidationProblem, place: "inside" },
    { record: ValidationInterview, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16814, name: "Derive ‘services-as-a-product’ offering"
// APQC PCF 8.0, element 16814, definition: "Productizing the service by defining the scope of the service/cost. Target market for the service and make the service more tangible."
export const e2_2_3_1_8: Element = {
  id: "2.2.3.1.8", level: 5, parent: E2_2_3_1,
  pcf_id: 16814,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("derive", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Requirement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 16815, name: "Define post launch support model"
// APQC PCF 8.0, element 16815, definition: "Defining SLAs (Service Level Agreement) and service level KPIs (Key Performance Indicator)."
export const e2_2_3_2: Element = {
  id: "2.2.3.2", level: 4, parent: E2_2_3,
  pcf_id: 16815,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: Requirement, type: "stored", place: "inside" },
    { record: SupportModelRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 17389, name: "Identify product/service bundling opportunities"
// APQC PCF 8.0, element 17389, definition: "Establishing areas of growth and further development of product/service mix, customization, market based changes, etc., to further demonstrate value to the customer in the competition."
export const e2_2_3_3: Element = {
  id: "2.2.3.3", level: 4, parent: E2_2_3,
  pcf_id: 17389,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.48), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: ConsiderBundleRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProductCapability, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
