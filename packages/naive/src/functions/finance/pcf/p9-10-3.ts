// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_10_3: Element = {
  id: "9.10.3", level: 3, parent: "9.10",
  apqc: { pcf_id: 10769, name: "Monitor currency exposure/hedge currency", definition: "Assessing exposure to potential financial losses as a result of changes in the value of currencies. Forecast the impact of movements in foreign currency values. Enter into financial transactions designed to offset or limit potential exposure to loss." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.35), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to offset or limit potential exposure to loss", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.10","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"9.3.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
