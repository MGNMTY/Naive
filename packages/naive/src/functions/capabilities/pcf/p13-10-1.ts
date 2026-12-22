// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E13_2_1, E13_9_3, E13_10, E13_10_1, E13_10_1_1 } from "./handles.ts";
import { E10_1_4, E10_4_4, E10_4_7, E10_4_11 } from "../../assets/pcf/handles.ts";
import { E3_3_7 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_2, E2_3_1, E2_3_3 } from "../../products/pcf/handles.ts";
import { E11_2_2 } from "../../risk-and-compliance/pcf/handles.ts";
import { E4_1_1, E4_2_1, E4_2_3, E4_3_2 } from "../../supply-chain/pcf/handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { SustainabilityPolicyDecision } from "../../metamodel/owed-decisions.ts";
import { LongTermStrategy, Relationship } from "../../metamodel/owed-records.ts";
import { DisclosureObligationsRequest, SustainabilityGoalsRequest, SustainabilityProjectRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { DisclosureDutyArisen, SustainabilityStrategyAccepted } from "../../metamodel/owed-triggers.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 21589, name: "Develop sustainability capability"
// APQC PCF 8.0, element 21589, definition: "Developing sustainability (ESG) capabilities for the organization. Understand and communicate legal, regulatory, and social/environmental requirements. Establish policies, objectives, guidelines and approaches for ESG efforts and reporting."
export const e13_10_1: Element = {
  id: "13.10.1", level: 3, parent: E13_10,
  pcf_id: 21589,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: SustainabilityGoalsRequest, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
    { record: SustainabilityProjectRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: SustainabilityStrategyAccepted },
    { kind: "event", ref: DisclosureDutyArisen },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_7,"kind":"control"},{"to":E4_2_3,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E10_1_4,"kind":"control"},{"to":E10_4_11,"kind":"control"},{"to":E4_2_1,"kind":"control"},{"to":E2_1_2,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_3_7,"kind":"control"},{"to":E4_1_1,"kind":"control"},{"to":E11_2_2,"kind":"control"},{"to":E2_3_1,"kind":"control"},{"to":E10_4_4,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E13_9_3,"kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

// APQC PCF 8.0, element 21590, name: "Identify sustainability requirements"
// APQC PCF 8.0, element 21590, definition: "Identifying, documenting, and communicating sustainability requirements. Closely examine all standards and matters of compliance relating to ESG. Determine protocols or standards to comply with, set by regulatory agencies or the organizations stakeholders."
export const e13_10_1_1: Element = {
  id: "13.10.1.1", level: 4, parent: E13_10_1,
  pcf_id: 21590,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.42), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21591, name: "Define sustainability disclosure requirements"
// APQC PCF 8.0, element 21591, definition: "Defining and communicating sustainability disclosure requirements. Clarify and align disclosure requirements to other organizational reporting requirements and needs. Integrate preparation and reporting activities."
export const e13_10_1_1_1: Element = {
  id: "13.10.1.1.1", level: 5, parent: E13_10_1_1,
  pcf_id: 21591,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: SustainabilityPolicyDecision, type: "stored", place: "inside" },
    { record: DisclosureObligationsRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Relationship, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E13_10_1_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21592, name: "Define sustainability governance requirements"
// APQC PCF 8.0, element 21592, definition: "Defining governance requirements for sustainability. Include structure, roles, alignment to organization models, processes and standards to be applied."
export const e13_10_1_1_2: Element = {
  id: "13.10.1.1.2", level: 5, parent: E13_10_1_1,
  pcf_id: 21592,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21593, name: "Define sustainability functional and performance requirements"
// APQC PCF 8.0, element 21593, definition: "Defining functional and performance requirements for sustainability. Align with ESG strategies, goals, and the implementation of sustainability efforts across the organization, provide a roadmap and visibility to shared and collective requirements."
export const e13_10_1_1_3: Element = {
  id: "13.10.1.1.3", level: 5, parent: E13_10_1_1,
  pcf_id: 21593,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Supplier, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21594, name: "Establish sustainability goals/objectives"
// APQC PCF 8.0, element 21594, definition: "Establishing organizational sustainability goals/objectives. Gather, align, and promote organization-wide sustainability goals that collectively address the overall sustainability requirements. Ensure the goals are measurable and have qualitative and quantitative targets."
export const e13_10_1_2: Element = {
  id: "13.10.1.2", level: 4, parent: E13_10_1,
  pcf_id: 21594,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityGoalsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: SustainabilityPolicyDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21595, name: "Create sustainability policies"
// APQC PCF 8.0, element 21595, definition: "Establishing, documenting, and communicating sustainability policies. Develop policies, written procedures, and supporting tools to dictate how the organization will meet policy requirements."
export const e13_10_1_3: Element = {
  id: "13.10.1.3", level: 4, parent: E13_10_1,
  pcf_id: 21595,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_10_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to dictate how the organization will meet policy requirements", DEFINITION_CUE, 0.88, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21596, name: "Define sustainability measures"
// APQC PCF 8.0, element 21596, definition: "Defining sustainability measures. Provide organization-wide measures, to include data collection strategies, calculations, analytics, and reporting formats."
export const e13_10_1_4: Element = {
  id: "13.10.1.4", level: 4, parent: E13_10_1,
  pcf_id: 21596,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SustainabilityPolicyDecision, place: "inside" },
    { record: SustainabilityGoalsRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21597, name: "Create sustainability plan(s)"
// APQC PCF 8.0, element 21597, definition: "Creating sustainability plans. Develop and socialize sustainability plans for the organization, functional units, and support services. Ensure alignment to sustainability requirements, goals, and governance."
export const e13_10_1_5: Element = {
  id: "13.10.1.5", level: 4, parent: E13_10_1,
  pcf_id: 21597,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SustainabilityProjectRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SustainabilityPolicyDecision, place: "inside" },
    { record: SustainabilityGoalsRequest, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
