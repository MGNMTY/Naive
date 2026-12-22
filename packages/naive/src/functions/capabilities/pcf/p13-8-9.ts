// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13_8 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { AnalyticModelComputation } from "../../metamodel/owed-computations.ts";
import { AnalyticModel, PreparedDataSet } from "../../metamodel/owed-records.ts";
import { CapabilitiesAgent } from "../../metamodel/owed-roles.ts";
import { AnalyticModelSentBack } from "../../metamodel/owed-triggers.ts";

// APQC PCF 8.0, element 21464, name: "Refine data models"
// APQC PCF 8.0, element 21464, definition: "Make required changes to data model based upon review with stakeholders."
export const e13_8_9: Element = {
  id: "13.8.9", level: 3, parent: E13_8,
  pcf_id: 21464,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: AnalyticModel, type: "computed", place: "inside", by: AnalyticModelComputation }], VIEW_DRAFT),
  output_types: proposed(["computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: AnalyticModel, place: "inside" },
    { record: PreparedDataSet, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: AnalyticModelSentBack }], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
