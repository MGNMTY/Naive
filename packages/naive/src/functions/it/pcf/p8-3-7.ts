// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_3_7: Element = {
  id: "8.3.7", level: 3, parent: "8.3",
  apqc: { pcf_id: 20749, name: "Develop and execute IT resilience and continuity operations", definition: "Create and execute a process to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat in IT. Maintain continuous IT operations to protect employees, assets, and overall brand equity." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to protect employees , assets , and overall brand equity", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.7.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_3_7_1: Element = {
  id: "8.3.7.1", level: 4, parent: "8.3.7",
  apqc: { pcf_id: 20750, name: "Conduct IT resilience improvement projects", definition: "Conducting projects to improve the strategy and process for rapidly adapting to any threat in IT." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to improve the strategy and process for rapidly adapting to any threat in IT", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_7_2: Element = {
  id: "8.3.7.2", level: 4, parent: "8.3.7",
  apqc: { pcf_id: 20751, name: "Develop, document, and maintain IT business continuity planning", definition: "Develop, document, and maintain plans to ensure uninterrupted operations of critical IT services (for example, ransomware recovery). Determine resources such as specialized personnel, equipment, support infrastructure, third-party access, legal and financial aspects." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure uninterrupted operations of critical IT services ( for example", DEFINITION_CUE, 0.99),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_7_3: Element = {
  id: "8.3.7.3", level: 4, parent: "8.3.7",
  apqc: { pcf_id: 20752, name: "Implement and enforce change control procedures", definition: "Implement and enforce procedures and policies in order to control changes in IT services and solutions. Manage changes in a rational and predictable manner for optimum resource utilization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_7_4: Element = {
  id: "8.3.7.4", level: 4, parent: "8.3.7",
  apqc: { pcf_id: 20753, name: "Execute recurring IT service provider business continuity", definition: "Review and implement resources (including external parties) necessary to support uninterrupted operations of critical IT services." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.56), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support uninterrupted operations of critical IT services", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_7_5: Element = {
  id: "8.3.7.5", level: 4, parent: "8.3.7",
  apqc: { pcf_id: 20754, name: "Provide IT resilience training", definition: "Conduct and manage employee training programs on IT resilience so that prospective risks can be avoided." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_7_6: Element = {
  id: "8.3.7.6", level: 4, parent: "8.3.7",
  apqc: { pcf_id: 20755, name: "Execute recurring IT business operations continuity", definition: "Implement regular resources supporting uninterrupted operations of critical IT services." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.53), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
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
