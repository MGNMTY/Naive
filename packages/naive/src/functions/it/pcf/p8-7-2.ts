// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_7_2: Element = {
  id: "8.7.2", level: 3, parent: "8.7",
  apqc: { pcf_id: 20873, name: "Define and develop service support strategy", definition: "Defining and creating a strategy for provision of support to users of IT services and solutions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"control"},{"to":"6.2.2","kind":"control"},{"to":"8.7.8","kind":"control"},{"to":"6.2.1","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"5.3.4","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"6.2.3","kind":"control"},{"to":"6.5.1","kind":"control"},{"to":"8.5.5","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_7_2_1: Element = {
  id: "8.7.2.1", level: 4, parent: "8.7.2",
  apqc: { pcf_id: 20874, name: "Assess business objectives and IT service support delivery", definition: "Assessing the goals of IT service support delivery and how it aligns to contribute to the overall business objectives." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to contribute to the overall business objectives", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_7_2_2: Element = {
  id: "8.7.2.2", level: 4, parent: "8.7.2",
  apqc: { pcf_id: 20875, name: "Define IT service support portfolio", definition: "Defining different IT support services and solutions such as remote support and cloud support. Include planned IT initiatives and ongoing IT services (such as application support)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_2_3: Element = {
  id: "8.7.2.3", level: 4, parent: "8.7.2",
  apqc: { pcf_id: 20876, name: "Create and maintain IT support model", definition: "Design and maintaining an IT support model that defines the processes and procedures needed to support users of IT services and solutions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_7_2_4: Element = {
  id: "8.7.2.4", level: 4, parent: "8.7.2",
  apqc: { pcf_id: 20877, name: "Develop IT support service sourcing strategy", definition: "Developing a strategy for sourcing resources to support users of IT services and solutions. Establish sources that will make use of e-mail, live support software online, or a tool where users can log a call or incident in order to retrieve IT support." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.92, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_7_2_5: Element = {
  id: "8.7.2.5", level: 4, parent: "8.7.2",
  apqc: { pcf_id: 20878, name: "Establish support service framework", definition: "Creating an agenda for the rules and regulations of support service that deal with providing support to users of IT services and solutions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_2_6: Element = {
  id: "8.7.2.6", level: 4, parent: "8.7.2",
  apqc: { pcf_id: 20879, name: "Provide service support tools and technology", definition: "Providing the tools and techniques to support users of IT services and solutions, and choosing the most appropriate tools and techniques. Evaluate the pros and cons of all the methodologies and tools available. Choose the most efficient and effective methodology." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support users of IT services", DEFINITION_CUE, 0.89, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
