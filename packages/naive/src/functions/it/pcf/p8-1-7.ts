// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_1_7: Element = {
  id: "8.1.7", level: 3, parent: "8.1",
  apqc: { pcf_id: 20648, name: "Analyze service performance", definition: "Proactively manage IT service levels against IT customer requirements." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.10","kind":"input"},{"to":"11.3.1","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"1.3.7","kind":"input"},{"to":"5.3.1","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_1_7_1: Element = {
  id: "8.1.7.1", level: 4, parent: "8.1.7",
  apqc: { pcf_id: 20649, name: "Assess SLA compliance", definition: "Gather data from each service target defined in an SLA for a time segment or review period to evaluate an overall performance percentage." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["each service target defined in an SLA for a time segment"], DEFINITION_CUE, 0.88, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to evaluate an overall performance percentage", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_1_7_2: Element = {
  id: "8.1.7.2", level: 4, parent: "8.1.7",
  apqc: { pcf_id: 20650, name: "Triage SLA compliance issues", definition: "Prioritizing SLA compliance issues and plan for remediation." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("triage", NAME_PARSE, null, ["grounded"]) },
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

export const e8_1_7_3: Element = {
  id: "8.1.7.3", level: 4, parent: "8.1.7",
  apqc: { pcf_id: 20647, name: "Collect feedback about IT products and services", definition: "Collecting customer feedback about IT products and services effectiveness based on overall satisfaction. The data is collected through surveys, customer responses, and feedbacks based on the delivered products/services." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"surveys"}, DEFINITION_CUE, 0.97, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_1_7_4: Element = {
  id: "8.1.7.4", level: 4, parent: "8.1.7",
  apqc: { pcf_id: 20938, name: "Synthesize and distribute IT performance information", definition: "Providing stakeholders with collected IT performance measures for further development based on evaluation." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.47), content: proposed("synthesize", NAME_PARSE, null, ["grounded"]) },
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
