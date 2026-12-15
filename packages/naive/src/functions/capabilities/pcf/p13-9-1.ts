// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_9_1: Element = {
  id: "13.9.1", level: 3, parent: "13.9",
  apqc: { pcf_id: 11180, name: "Determine environmental health and safety impacts", definition: "Determining the impact of EHS offering--and the procedures it employs to process them--on the environment at large, as well as the health and safety of employees. Evaluate the environmental impact of the organization's products, services, and operations. Conduct health, safety, and environmental audits." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"11.3.1","kind":"input"},{"to":"11.4.5","kind":"input"},{"to":"11.3.6","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"11.1.2","kind":"input"},{"to":"11.2.1","kind":"input"},{"to":"12.3.2","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"11.1.3","kind":"input"},{"to":"13.10.1","kind":"input"},{"to":"10.4.9","kind":"input"},{"to":"11.1.1","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e13_9_1_1: Element = {
  id: "13.9.1.1", level: 4, parent: "13.9.1",
  apqc: { pcf_id: 11186, name: "Evaluate environmental impact of products, services, and operations", definition: "Evaluating the impact of offerings and the auxiliary operations required to process them on the immediate ecosystem and the environment at large. Study the lifecycle of the products/services offered by the organization. Estimate any affect on the environment through metrics such as a calculation of carbon footprint." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_9_1_2: Element = {
  id: "13.9.1.2", level: 4, parent: "13.9.1",
  apqc: { pcf_id: 11187, name: "Conduct health and safety and environmental audits", definition: "Conducting an inspection to verify that the organization adequately complies with the environmental, health, and safety standards. Audit procedures and records regarding responsibility for the environment, health, and safety." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.59), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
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
