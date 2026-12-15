// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_8_5: Element = {
  id: "13.8.5", level: 3, parent: "13.8",
  apqc: { pcf_id: 21461, name: "Prepare data", definition: "Creation and validation of data in order to initiate the process of analysis." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("initiate the process of analysis", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.1.1","kind":"input"},{"to":"3.1.2","kind":"input"},{"to":"3.4.1","kind":"input"},{"to":"6.4.2","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"8.3.6","kind":"input"},{"to":"11.3.5","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.3","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"3.2.5","kind":"input"},{"to":"6.5.1","kind":"input"},{"to":"6.5.2","kind":"input"},{"to":"6.5.3","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
