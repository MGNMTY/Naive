// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_5, E13_5_3 } from "./handles.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { KmApproachesDecision, KmStrategyDecision } from "../../metamodel/owed-decisions.ts";
import { KmAssessment } from "../../metamodel/owed-records.ts";
import { KmChangeRequest, KmItNeedsRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent, Founder } from "../../metamodel/owed-roles.ts";
import { KmApproachGapFound, KmStrategyDecided } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { KnowledgeArticle } from "../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";

// APQC PCF 8.0, element 20965, name: "Design and implement KM capabilities"
// APQC PCF 8.0, element 20965, definition: "Creating knowledge bases and other repositories to preserve and develop company expertise, and to train new employees."
export const e13_5_3: Element = {
  id: "13.5.3", level: 3, parent: E13_5,
  pcf_id: 20965,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: KmApproachesDecision, type: "stored", place: "inside" },
    { record: KmChangeRequest, type: "stored", place: "inside" },
    { record: KmItNeedsRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: KmAssessment, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
    { record: Connection, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: KmStrategyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: KmStrategyDecided },
    { kind: "event", ref: KmApproachGapFound },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to preserve and develop company expertise , and to train new employees", DEFINITION_CUE, 1),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11114, name: "Develop new KM approaches"
// APQC PCF 8.0, element 11114, definition: "Designing new policies, procedures, and guidelines to support knowledge management."
export const e13_5_3_1: Element = {
  id: "13.5.3.1", level: 4, parent: E13_5_3,
  pcf_id: 11114,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmApproachesDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KmAssessment, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: KmStrategyDecision, source: E13_5_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support knowledge management", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20966, name: "Design resource model for KM approaches"
// APQC PCF 8.0, element 20966, definition: "Creating a model to describe resources and approaches to organization's knowledge management. Establish standards and guidelines to be followed."
export const e13_5_3_2: Element = {
  id: "13.5.3.2", level: 4, parent: E13_5_3,
  pcf_id: 20966,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("the design asks a resource model of Human Capital, and the process lists no request that carries it"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 11115, name: "Implement new KM approaches"
// APQC PCF 8.0, element 11115, definition: "Implementing new policies, procedures, and guidelines to support knowledge management."
export const e13_5_3_3: Element = {
  id: "13.5.3.3", level: 4, parent: E13_5_3,
  pcf_id: 11115,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmChangeRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("support knowledge management", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20967, name: "Leverage and enhance IT for KM approaches"
// APQC PCF 8.0, element 20967, definition: "Using existing technologies to improve an organization’s knowledge management processes. Research available third-party offerings. Develop proprietary solutions. Employ knowledge engineers, data scientists and other relevant personnel."
export const e13_5_3_4: Element = {
  id: "13.5.3.4", level: 4, parent: E13_5_3,
  pcf_id: 20967,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("leverage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: KmItNeedsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KmApproachesDecision, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 20968, name: "Develop measures"
// APQC PCF 8.0, element 20968, definition: "Creating metrics that can be used to systematically describe KM approaches and capabilities. Choose applicable scales, benchmarks and units of measure. Determine required precision and error rates."
export const e13_5_3_5: Element = {
  id: "13.5.3.5", level: 4, parent: E13_5_3,
  pcf_id: 20968,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: Metric, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to systematically describe KM approaches and capabilities", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};
