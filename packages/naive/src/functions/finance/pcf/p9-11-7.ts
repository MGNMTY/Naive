// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_11_7: Element = {
  id: "9.11.7", level: 3, parent: "9.11",
  apqc: { pcf_id: 14095, name: "Document trade", definition: "Documenting and recording the trade processes while making transactions, noting the description, quality, number, transportation medium, indemnity, and inspection." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("document", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.7.3","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"8.4.4","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"9.11.6","kind":"input"},{"to":"12.4.4","kind":"input"},{"to":"12.4.7","kind":"input"},{"to":"13.1.4","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"8.4.3","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"9.11.2","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"13.5.3","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
