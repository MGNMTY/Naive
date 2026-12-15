// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_3_6: Element = {
  id: "8.3.6", level: 3, parent: "8.3",
  apqc: { pcf_id: 20743, name: "Conduct and analyze IT compliance assessments", definition: "Evaluate and analyze the IT environment for the compliance of industry regulations and government legislation. Ensure that IT capability and resources meet the set standards." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"11.3.1","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"8.3.1","kind":"input"},{"to":"9.8.3","kind":"input"},{"to":"12.3.2","kind":"input"},{"to":"13.3.3","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"11.3.6","kind":"input"},{"to":"8.3.3","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"8.3.2","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_3_6_1: Element = {
  id: "8.3.6.1", level: 4, parent: "8.3.6",
  apqc: { pcf_id: 20744, name: "Conduct projects to enhance IT compliance and remediate risk", definition: "Conducting projects in order to enhance set standards, established guidelines, and risk preventive measures for IT risk and resilience." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to enhance IT compliance and remediate risk", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_6_2: Element = {
  id: "8.3.6.2", level: 4, parent: "8.3.6",
  apqc: { pcf_id: 20745, name: "Conduct IT compliance control auditing of internal and external services", definition: "Examine compliance control systems and tools implemented for internal and external IT services." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_6_3: Element = {
  id: "8.3.6.3", level: 4, parent: "8.3.6",
  apqc: { pcf_id: 20746, name: "Perform IT compliance reporting", definition: "Execute IT compliance reporting in order to review processes, standards, regulations, and laws are followed as laid out by the regulatory bodies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("comply", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_6_4: Element = {
  id: "8.3.6.4", level: 4, parent: "8.3.6",
  apqc: { pcf_id: 20747, name: "Identify and escalate IT compliance issues and remediation requirements", definition: "Identify and escalate issues related to IT compliance to ensure that corrective measures are taken." },
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure that corrective measures are taken", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_6_5: Element = {
  id: "8.3.6.5", level: 4, parent: "8.3.6",
  apqc: { pcf_id: 20748, name: "Support external audits and reports", definition: "Supporting audits and reports through external resources. This process requires the organization to follow all the regulations set forth by external auditors." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("support", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"to follow all the regulations set forth by external auditors","source":"APQC definition"}], DEFINITION_CUE, 1, ["grounded"]),
  mechanism: proposed({"role":"external resources"}, DEFINITION_CUE, 0.87, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
