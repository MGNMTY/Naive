// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_4_2: Element = {
  id: "6.4.2", level: 3, parent: "6.4",
  apqc: { pcf_id: 20112, name: "Assess the likelihood and consequences of occurrence of any hazards", definition: "Performing risk analysis. Identify all dangers, evaluate how probable they are, and what kinds of negative results or adverse side effect they carry." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"8.3.2","kind":"input"},{"to":"8.3.4","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"11.4.1","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"6.2.5","kind":"input"},{"to":"8.3.1","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"11.3.6","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"13.9.3","kind":"input"},{"to":"1.2.3","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};
