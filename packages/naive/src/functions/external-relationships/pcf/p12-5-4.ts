// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e12_5_4: Element = {
  id: "12.5.4", level: 3, parent: "12.5",
  apqc: { pcf_id: 11069, name: "Create press releases", definition: "Developing press releases to communicate developments and generate interest in the organization." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to communicate developments and generate interest in the organization", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"12.5.5","kind":"input"},{"to":"13.6.6","kind":"input"},{"to":"12.5.2","kind":"input"},{"to":"13.6.7","kind":"input"},{"to":"13.6.5","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
