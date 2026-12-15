// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_7_7: Element = {
  id: "7.7.7", level: 3, parent: "7.7",
  apqc: { pcf_id: 21441, name: "Develop workforce analytics", definition: "Understand, develop, and gather workforce data in support of stakeholder requirements." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"7.1.1","kind":"input"},{"to":"7.1.2","kind":"input"},{"to":"7.7.1","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"1.2.5","kind":"input"},{"to":"7.1.3","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.2","kind":"input"},{"to":"13.8.3","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"1.1.3","kind":"input"},{"to":"1.1.5","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"5.2.2","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

export const e7_7_7_1: Element = {
  id: "7.7.7.1", level: 4, parent: "7.7.7",
  apqc: { pcf_id: 21442, name: "Determine stakeholder requirements", definition: "Collect and manage requirements from various enterprise stakeholders about workforce analytics." },
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: proposed(["various enterprise stakeholders about workforce analytics"], DEFINITION_CUE, 0.8, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_7_7_2: Element = {
  id: "7.7.7.2", level: 4, parent: "7.7.7",
  apqc: { pcf_id: 21443, name: "Identify research questions", definition: "Summarize stakeholder requirements into discrete research questions in support of workforce analytics." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.58), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e7_7_7_3: Element = {
  id: "7.7.7.3", level: 4, parent: "7.7.7",
  apqc: { pcf_id: 21444, name: "Select workforce analysis methodology", definition: "Consider stakeholder requirements, research questions, and organizations standards around research to select appropriate research methodology in support of workforce analytics." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to select appropriate research methodology in support of workforce analytics", DEFINITION_CUE, 0.86, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_7_7_4: Element = {
  id: "7.7.7.4", level: 4, parent: "7.7.7",
  apqc: { pcf_id: 21445, name: "Identify workforce data sources", definition: "Identify appropriate data sources for workforce analytics data while considering organizational standards for data sources." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e7_7_7_5: Element = {
  id: "7.7.7.5", level: 4, parent: "7.7.7",
  apqc: { pcf_id: 21446, name: "Gather workforce data", definition: "Collect and procure, as needed, workforce data from internal and external data sources in support of workforce analytics." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["internal"], DEFINITION_CUE, 0.79, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
