// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_3_2: Element = {
  id: "11.3.2", level: 3, parent: "11.3",
  apqc: { pcf_id: 11202, name: "Contact and confer with experts", definition: "Discussing and soliciting advice from experts for in order to incorporate their suggestion (regarding Create remediation plans [11201])." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("contact", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("incorporate their suggestion ( regarding Create remediation plans [ 11201 ] )", DEFINITION_CUE, 0.83),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"11.3.1","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"11.3.6","kind":"input"},{"to":"13.8.11","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
