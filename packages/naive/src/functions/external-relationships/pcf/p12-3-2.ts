// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e12_3_2: Element = {
  id: "12.3.2", level: 3, parent: "12.3",
  apqc: { pcf_id: 11043, name: "Report audit findings", definition: "Reporting audit findings to management. Practice an internal audit with criteria for confirming a problem, a description of the situation, and the root cause of the problem. Make recommendations that resolve the issue." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("report", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"11.3.1","kind":"input"},{"to":"8.3.1","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"11.3.6","kind":"input"},{"to":"13.3.3","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"8.3.3","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.6.6","kind":"input"},{"to":"8.6.2","kind":"input"},{"to":"8.3.2","kind":"input"},{"to":"9.8.1","kind":"input"},{"to":"11.3.3","kind":"input"},{"to":"13.4.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
