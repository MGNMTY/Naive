// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_10_4: Element = {
  id: "9.10.4", level: 3, parent: "9.10",
  apqc: { pcf_id: 10770, name: "Report results", definition: "Documenting and reporting accounting entries to formally report financial gains or losses experienced as a result of foreign exchange activity." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("result", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to formally report financial gains or losses experienced as a result of foreign exchange activity", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.1.5","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"13.6.6","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"9.1.1","kind":"input"},{"to":"12.3.1","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"12.4.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
