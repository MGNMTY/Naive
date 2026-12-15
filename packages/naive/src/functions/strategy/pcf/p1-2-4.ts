// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_2_4: Element = {
  id: "1.2.4", level: 3, parent: "1.2",
  apqc: { pcf_id: 10040, name: "Coordinate and align cross-functional and process strategies", definition: "Aligning the approach and method of individual units, departments, systems, and operations within the organization, in accordance with the larger strategic course adopted. Employ the organization's strategic path to guide the functions, divisions, and operations. Calibrate the plan and method of each functional area, as well as the processes therein, to Select the long-term business strategy [10039]." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("coordinate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to guide the functions , divisions , and operations", DEFINITION_CUE, 0.75),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.3.2","kind":"control"},{"to":"5.3.3","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"3.5.6","kind":"control"},{"to":"4.4.2","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"8.7.8","kind":"control"},{"to":"9.6.1","kind":"control"},{"to":"10.1.4","kind":"control"},{"to":"3.5.2","kind":"control"},{"to":"3.5.7","kind":"control"},{"to":"3.5.8","kind":"control"},{"to":"4.3.1","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"5.4.3","kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
