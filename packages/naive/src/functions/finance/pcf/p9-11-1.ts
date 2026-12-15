// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_11_1: Element = {
  id: "9.11.1", level: 3, parent: "9.11",
  apqc: { pcf_id: 14090, name: "Screen sanctioned party list", definition: "Evaluating the approved list of parties for engaging in international trade in order to ensure the safety of the organization's business transactions. Examine agents that have been granted legal rights to engage in global trade and their credentials." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("sanction", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure the safety of the organization 's business transactions", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.6","kind":"input"},{"to":"6.4.2","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.8.10","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
