// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E10 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 19238, name: "Maintain assets"
// APQC PCF 8.0, element 19238, definition: "Preserving assets through the planning, managing, and performance of preventative, routine, and critical maintenance work."
export const e10_3: Element = {
  id: "10.3", level: 2, parent: E10,
  pcf_id: 19238,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("a process group's contract is computed from its processes and never written (B1)"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
