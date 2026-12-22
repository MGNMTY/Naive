// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8 } from "./handles.ts";
import { E11_3_1, E11_3_6 } from "../../risk-and-compliance/pcf/handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AnalysisResult } from "../../metamodel/owed-records.ts";
import { RemedialActionRequest } from "../../metamodel/owed-requests.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { AnalysisReportShortcomingFound } from "../../metamodel/owed-triggers.ts";
import { Postmortem } from "../../../records/types/postmortem.record.ts";
import { Process } from "../../../records/types/process.record.ts";

// APQC PCF 8.0, element 20964, name: "Identify remedial actions"
// APQC PCF 8.0, element 20964, definition: "Determining the steps that need to be taken to correct the shortcomings."
export const e13_8_11: Element = {
  id: "13.8.11", level: 3, parent: E13_8,
  pcf_id: 20964,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: RemedialActionRequest, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: AnalysisResult, place: "inside" },
    { record: Process, place: "inside" },
    { record: Postmortem, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalysisReportShortcomingFound }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: proposed("to be taken to correct the shortcomings", DEFINITION_CUE, 0.9, ["grounded"]),
  arrows: proposed([{"to":E11_3_1,"kind":"input"},{"to":E11_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
