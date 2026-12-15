// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_3_1: Element = {
  id: "6.3.1", level: 3, parent: "6.3",
  apqc: { pcf_id: 20605, name: "Register products", definition: "Filing product registrations." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("register", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"2.1.2","kind":"input"},{"to":"2.1.4","kind":"input"},{"to":"13.2.1","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"12.4.4","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"2.1.3","kind":"input"},{"to":"13.6.5","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
