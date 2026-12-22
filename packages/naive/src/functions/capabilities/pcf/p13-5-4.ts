// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_5, E13_5_4 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { KmApproachChangeDecision, KmStrategyDecision } from "../../metamodel/owed-decisions.ts";
import { KmAssessment } from "../../metamodel/owed-records.ts";
import { KmEngagementRequest, KmItNeedsRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { KmAssessmentFellBelowLine, KmUseOutgrewInfrastructure } from "../../metamodel/owed-triggers.ts";

// APQC PCF 8.0, element 20969, name: "Evolve and sustain KM capabilities"
// APQC PCF 8.0, element 20969, definition: "Developing resources for improved knowledge management and knowledge engineering. Suggested KPIs"
export const e13_5_4: Element = {
  id: "13.5.4", level: 3, parent: E13_5,
  pcf_id: 20969,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("evolve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KmApproachChangeDecision, type: "stored", place: "inside" },
    { record: KmEngagementRequest, type: "stored", place: "inside" },
    { record: KmItNeedsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], VIEW_DRAFT),
  controls: proposed([{ ref: KmStrategyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: KmAssessmentFellBelowLine },
    { kind: "event", ref: KmUseOutgrewInfrastructure },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11113, name: "Enhance/Modify existing KM approaches"
// APQC PCF 8.0, element 11113, definition: "Leveraging KM evaluations and identified gap to enhance existing approaches."
export const e13_5_4_1: Element = {
  id: "13.5.4.1", level: 4, parent: E13_5_4,
  pcf_id: 11113,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("modify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmApproachChangeDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: KmStrategyDecision, source: E13_5_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance existing approaches", DEFINITION_CUE, 0.92, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20970, name: "Sustain awareness and engagement"
// APQC PCF 8.0, element 20970, definition: "Developing awareness about available knowledge bases and promoting their use to maximize their impact."
export const e13_5_4_2: Element = {
  id: "13.5.4.2", level: 4, parent: E13_5_4,
  pcf_id: 20970,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.38), content: proposed("sustain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmEngagementRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20971, name: "Expand KM infrastructure to meet demand"
// APQC PCF 8.0, element 20971, definition: "Augmenting available resources to better leverage the offerings of the organization to serve existing clients and to expand the client base."
export const e13_5_4_3: Element = {
  id: "13.5.4.3", level: 4, parent: E13_5_4,
  pcf_id: 20971,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("expand", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmItNeedsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmAssessment, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet demand", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: hole("not derived yet"),
};
