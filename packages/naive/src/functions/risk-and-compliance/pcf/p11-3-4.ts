// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_3_4: Element = {
  id: "11.3.4", level: 3, parent: "11.3",
  apqc: { pcf_id: 11204, name: "Investigate legal aspects", definition: "Examining regulatory and legislative frameworks. Obligate the organization to remediate any damages through compensations, fines, and any other remedial efforts necessitated to correct the situations. Analyze local environmental laws, binding international covenants, etc. in order to examine legal accuracy about the rules and procedures." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("investigate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("examine legal accuracy about the rules", DEFINITION_CUE, 0.89, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.10","kind":"input"},{"to":"12.4.8","kind":"input"},{"to":"11.2.1","kind":"input"},{"to":"10.4.7","kind":"control"},{"to":"10.4.8","kind":"control"},{"to":"11.3.6","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
