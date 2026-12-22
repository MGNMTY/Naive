// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E7 } from "./handles.ts";
import { NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21451, name: "Manage employee communication"
// APQC PCF 8.0, element 21451, definition: "Creating an effective plan that initiates and promotes communication and engagement among the employees and between employees and management."
export const e7_8: Element = {
  id: "7.8", level: 2, parent: E7,
  pcf_id: 21451,
  verb: { generic: hole("not derived yet"), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("a process group's contract is computed from its processes and never written (B1)"),
  controls: hole("a process group's contract is computed from its processes and never written (B1)"),
  mechanism: hole("a process group's contract is computed from its processes and never written (B1)"),
  trigger: hole("a process group's contract is computed from its processes and never written (B1)"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
