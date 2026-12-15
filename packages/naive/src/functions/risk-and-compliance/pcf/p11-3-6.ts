// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_3_6: Element = {
  id: "11.3.6", level: 3, parent: "11.3",
  apqc: { pcf_id: 11206, name: "Amend or create policy", definition: "Crafting a new framework of policies and procedures for deploying remediation efforts, or change existing policies and procedures. Adapt the policy structure to the context of the apposite national and international regulatory frameworks." },
  verb: { generic: hole("not derived yet"), content: proposed("amend", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.3.4","kind":"control"},{"to":"5.3.3","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"8.5.5","kind":"control"},{"to":"9.7.6","kind":"control"},{"to":"9.11.9","kind":"control"},{"to":"10.1.4","kind":"control"},{"to":"10.3.2","kind":"control"},{"to":"10.3.3","kind":"control"},{"to":"10.4.7","kind":"control"},{"to":"10.4.8","kind":"control"},{"to":"10.4.11","kind":"control"},{"to":"1.3.5","kind":"control"},{"to":"2.3.3","kind":"control"},{"to":"4.4.3","kind":"control"}], PAIRWISE_ARROWS, 0.99),
};
