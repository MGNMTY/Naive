// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_1_4: Element = {
  id: "6.1.4", level: 3, parent: "6.1",
  apqc: { pcf_id: 10382, name: "Define customer service policies and procedures", definition: "Develop policies and procedures for delivering customer service, including handling customer complaints, resolving issues, and maintaining customer records." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"6.2.2","kind":"control"},{"to":"3.5.2","kind":"control"},{"to":"5.3.4","kind":"control"},{"to":"6.2.1","kind":"control"},{"to":"6.2.3","kind":"control"},{"to":"8.1.6","kind":"control"},{"to":"8.7.3","kind":"control"},{"to":"3.3.6","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"5.4.1","kind":"control"},{"to":"6.3.2","kind":"control"},{"to":"6.3.4","kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
