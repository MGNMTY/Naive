// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e5_3_2: Element = {
  id: "5.3.2", level: 3, parent: "5.3",
  apqc: { pcf_id: 21636, name: "Perform service delivery system startup", definition: "Establishing and activating the service delivery system, including preparing resources, processes, and controls required to begin delivering services." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to begin delivering services", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"mechanism"},{"to":"5.4.2","kind":"mechanism"},{"to":"8.7.6","kind":"mechanism"},{"to":"8.7.8","kind":"mechanism"},{"to":"6.2.2","kind":"mechanism"},{"to":"4.4.5","kind":"mechanism"},{"to":"5.4.3","kind":"mechanism"},{"to":"13.6.6","kind":"mechanism"},{"to":"3.5.7","kind":"mechanism"},{"to":"6.2.1","kind":"mechanism"},{"to":"7.5.2","kind":"mechanism"}], PAIRWISE_ARROWS, 0.95),
};
