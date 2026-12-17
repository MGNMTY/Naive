// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_8_4: Element = {
  id: "13.8.4", level: 3, parent: "13.8",
  apqc: { pcf_id: 20961, name: "Collect data", definition: "Gathering and harvesting structured and unstructured data from disparate sources. Clean and pre-process data. Remove duplicates. Convert to a uniform format to make records comparable." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{"record_type":"disparate sources","place":"inside"}], DEFINITION_CUE, 0.99, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make records comparable", DEFINITION_CUE, 1, ["grounded"]),
  arrows: proposed([{"to":"3.1.1","kind":"input"},{"to":"3.1.2","kind":"input"},{"to":"3.4.1","kind":"input"},{"to":"7.2.5","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.3","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.2.8","kind":"input"},{"to":"2.1.4","kind":"input"},{"to":"3.2.5","kind":"input"},{"to":"3.2.7","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
