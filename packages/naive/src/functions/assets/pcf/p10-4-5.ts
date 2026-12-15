// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e10_4_5: Element = {
  id: "10.4.5", level: 3, parent: "10.4",
  apqc: { pcf_id: 21579, name: "Dismantle assets", definition: "Dismantling an asset into manageable parts. The parts may follow different dispositions, such as resale, reuse, recycle, etc." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("dismantle", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"10.4.6","kind":"input"},{"to":"10.4.7","kind":"input"},{"to":"9.3.3","kind":"input"},{"to":"10.4.3","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
