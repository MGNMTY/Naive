// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_8_1: Element = {
  id: "13.8.1", level: 3, parent: "13.8",
  apqc: { pcf_id: 21459, name: "Identify needs from stakeholders", definition: "Gathering information from stakeholders prior to conducting analytics." },
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([{"record_type":"stakeholders","place":"inside"}], DEFINITION_CUE, 0.75, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":"8.5.1","kind":"input"},{"to":"13.8.2","kind":"input"},{"to":"1.2.8","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"2.2.2","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"3.3.1","kind":"input"},{"to":"4.2.2","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"5.3.1","kind":"input"},{"to":"8.5.2","kind":"input"},{"to":"8.5.3","kind":"input"},{"to":"8.6.2","kind":"input"},{"to":"8.7.1","kind":"input"},{"to":"11.4.1","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};
