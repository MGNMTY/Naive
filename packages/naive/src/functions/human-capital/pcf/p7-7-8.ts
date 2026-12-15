// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_7_8: Element = {
  id: "7.7.8", level: 3, parent: "7.7",
  apqc: { pcf_id: 21447, name: "Implement workforce analytics", definition: "Transform, develop, and communicate workforce data into analytics in support of organizational requirements." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"7.1.1","kind":"input"},{"to":"7.1.2","kind":"input"},{"to":"7.1.3","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"1.2.5","kind":"input"},{"to":"7.7.1","kind":"input"},{"to":"13.7.1","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"1.1.5","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"7.5.3","kind":"input"},{"to":"9.1.2","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.4.1","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

export const e7_7_8_1: Element = {
  id: "7.7.8.1", level: 4, parent: "7.7.8",
  apqc: { pcf_id: 21448, name: "Transform workforce analysis data", definition: "Logically and statistically validate collected or purchased data in support of analytics needs" },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("transform", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_7_8_2: Element = {
  id: "7.7.8.2", level: 4, parent: "7.7.8",
  apqc: { pcf_id: 21449, name: "Develop insights into workforce analytics outcomes", definition: "Synthesize insights from workforce analytics data" },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["workforce analytics data"], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_7_8_3: Element = {
  id: "7.7.8.3", level: 4, parent: "7.7.8",
  apqc: { pcf_id: 21450, name: "Communicate workforce analysis outcomes", definition: "Summarize, package, and distribute results of workforce analysis." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
