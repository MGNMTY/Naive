// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E9_3_3 } from "../../finance/pcf/handles.ts";
import { E10_4, E10_4_3, E10_4_6, E10_4_7 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21579, name: "Dismantle assets"
// APQC PCF 8.0, element 21579, definition: "Dismantling an asset into manageable parts. The parts may follow different dispositions, such as resale, reuse, recycle, etc."
export const e10_4_5: Element = {
  id: "10.4.5", level: 3, parent: E10_4,
  pcf_id: 21579,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("dismantle", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E10_4_6,"kind":"input"},{"to":E10_4_7,"kind":"input"},{"to":E9_3_3,"kind":"input"},{"to":E10_4_3,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
