// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E7_1_1, E7_1_2, E7_1_3, E7_5_3, E7_7, E7_7_1, E7_7_8 } from "./handles.ts";
import { E13_1_5, E13_4_1, E13_7_1, E13_7_3, E13_8_10 } from "../../capabilities/pcf/handles.ts";
import { E9_1_2 } from "../../finance/pcf/handles.ts";
import { E1_1_5, E1_2_5, E1_2_7, E1_3_1 } from "../../strategy/pcf/handles.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { WorkforceInsightsComputation } from "../../metamodel/owed-computations.ts";
import { WorkforceAnalysis, WorkforceInsights } from "../../metamodel/owed-records.ts";
import { SendInsightsRequest } from "../../metamodel/owed-requests.ts";
import { HumanCapitalAgent } from "../../metamodel/owed-roles.ts";
import { WorkforceAnalysisDesignAccepted } from "../../metamodel/owed-triggers.ts";
import { People } from "../../../records/types/people.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";

// APQC PCF 8.0, element 21447, name: "Implement workforce analytics"
// APQC PCF 8.0, element 21447, definition: "Transform, develop, and communicate workforce data into analytics in support of organizational requirements."
export const e7_7_8: Element = {
  id: "7.7.8", level: 3, parent: E7_7,
  pcf_id: 21447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([
    { record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation },
    { record: SendInsightsRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PublicationPolicy, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: WorkforceAnalysisDesignAccepted }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E7_1_1,"kind":"input"},{"to":E7_1_2,"kind":"input"},{"to":E7_1_3,"kind":"input"},{"to":E13_8_10,"kind":"input"},{"to":E1_2_5,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_7_1,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E1_1_5,"kind":"input"},{"to":E1_2_7,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E7_5_3,"kind":"input"},{"to":E9_1_2,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_4_1,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

// APQC PCF 8.0, element 21448, name: "Transform workforce analysis data"
// APQC PCF 8.0, element 21448, definition: "Logically and statistically validate collected or purchased data in support of analytics needs"
export const e7_7_8_1: Element = {
  id: "7.7.8.1", level: 4, parent: E7_7_8,
  pcf_id: 21448,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("transform", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21449, name: "Develop insights into workforce analytics outcomes"
// APQC PCF 8.0, element 21449, definition: "Synthesize insights from workforce analytics data"
export const e7_7_8_2: Element = {
  id: "7.7.8.2", level: 4, parent: E7_7_8,
  pcf_id: 21449,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: WorkforceInsights, type: "computed", place: "inside", by: WorkforceInsightsComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: WorkforceAnalysis, place: "inside" },
    { record: WorkforceInsights, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21450, name: "Communicate workforce analysis outcomes"
// APQC PCF 8.0, element 21450, definition: "Summarize, package, and distribute results of workforce analysis."
export const e7_7_8_3: Element = {
  id: "7.7.8.3", level: 4, parent: E7_7_8,
  pcf_id: 21450,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SendInsightsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: WorkforceInsights, place: "inside" }], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicationPolicy, source: E7_7_8 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
