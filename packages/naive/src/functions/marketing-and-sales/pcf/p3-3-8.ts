// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e3_3_8: Element = {
  id: "3.3.8", level: 3, parent: "3.3",
  apqc: { pcf_id: 21425, name: "Develop go-to-market strategy", definition: "Creation of a plan detailing how a company plans to execute a successful product release and promotion, and ultimately its sale to customers." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.5.8","kind":"control"},{"to":"3.5.7","kind":"control"},{"to":"3.5.6","kind":"control"},{"to":"10.4.3","kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
