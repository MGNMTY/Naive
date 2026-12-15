// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_4_3: Element = {
  id: "1.4.3", level: 3, parent: "1.4",
  apqc: { pcf_id: 20955, name: "Establish business model governance", definition: "Creating and implementing a strategy, responsibilities and control mechanisms for managing business models that are timely, efficient and cost-effective." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.4.1","kind":"control"},{"to":"1.4.2","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"2.1.1","kind":"control"},{"to":"2.1.4","kind":"control"},{"to":"2.3.3","kind":"control"},{"to":"3.5.8","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"8.7.3","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"9.1.4","kind":"control"},{"to":"13.2.1","kind":"control"},{"to":"13.6.3","kind":"control"},{"to":"13.6.6","kind":"control"},{"to":"1.3.5","kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
