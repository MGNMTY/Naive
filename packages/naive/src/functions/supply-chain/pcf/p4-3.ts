// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E4 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 10217, name: "Produce/Assemble/Test product"
// APQC PCF 8.0, element 10217, definition: "Processing and delivering the finished goods manufactured by the organization. Schedule the production of products. Execute the product production activities. Perform tests to oversee and ensure quality of production. Maintain records of the production process. Track lots. Suggested KPI"
export const e4_3: Element = {
  id: "4.3", level: 2, parent: E4,
  pcf_id: 10217,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("a process group's contract is computed from its processes and never written (B1)"),
  conditions: hole("not derived yet"),
  purpose: proposed("to oversee and ensure quality of production", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
