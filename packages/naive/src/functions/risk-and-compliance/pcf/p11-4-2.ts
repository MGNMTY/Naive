// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_4_2: Element = {
  id: "11.4.2", level: 3, parent: "11.4",
  apqc: { pcf_id: 11222, name: "Perform continuous business operations planning", definition: "Developing plans to ensure continuous business operations." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure continuous business operations", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"control"},{"to":"10.1.4","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};
