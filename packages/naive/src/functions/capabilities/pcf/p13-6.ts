// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E13 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21646, name: "Manage Content"
// APQC PCF 8.0, element 21646, definition: "Storing, managing, curating and delivering enterprise content and knowledge assets to enable consistent reuse and informed decision making. Establish structures and governance that support classification, semantic enrichment, and lifecycle management of content across formats and repositories. This includes all forms of emerging technologies such as artificial intelligence (AI), machine learning assisted tagging, automated classification, and semantic content processing."
export const e13_6: Element = {
  id: "13.6", level: 2, parent: E13,
  pcf_id: 21646,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.62), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("a process group's contract is computed from its processes and never written (B1)"),
  conditions: hole("not derived yet"),
  purpose: proposed("enable consistent reuse", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
