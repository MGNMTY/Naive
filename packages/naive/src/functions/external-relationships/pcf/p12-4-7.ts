// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E12_4 } from "./handles.ts";
import { NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 11050, name: "Resolve disputes and litigations"
// APQC PCF 8.0, element 11050, definition: "Resolving disputes or civil lawsuits internally or externally."
export const e12_4_7: Element = {
  id: "12.4.7", level: 3, parent: E12_4,
  pcf_id: 11050,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: hole("not derived yet"), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
