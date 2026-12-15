// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_1_2: Element = {
  id: "8.1.2", level: 3, parent: "8.1",
  apqc: { pcf_id: 20612, name: "Identify IT customer transformation needs", definition: "Identifying changing needs of staff dependent on information technology based on continuous improvement to deliver results according to organizational goals. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI)." },
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("continuous improvement to deliver results according to organizational goals", DEFINITION_CUE, 0.83, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.1.2","kind":"input"},{"to":"5.3.1","kind":"input"},{"to":"8.1.3","kind":"input"},{"to":"8.2.2","kind":"input"},{"to":"8.2.7","kind":"input"},{"to":"8.5.1","kind":"input"},{"to":"8.6.2","kind":"input"},{"to":"8.7.1","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.4.2","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"3.2.1","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

export const e8_1_2_1: Element = {
  id: "8.1.2.1", level: 4, parent: "8.1.2",
  apqc: { pcf_id: 20613, name: "Understand business requirements for IT capabilities", definition: "Understanding business requirements for the existing IT environment as well as future IT needs." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.35), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

export const e8_1_2_2: Element = {
  id: "8.1.2.2", level: 4, parent: "8.1.2",
  apqc: { pcf_id: 20614, name: "Understand IT landscape", definition: "Understanding the complete logical structure and working of the organization's IT landscape. Assess the configuration of hardware and software (IT Assets) across the organization that supports overall business operations." },
  verb: { generic: hole("not derived yet"), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

export const e8_1_2_3: Element = {
  id: "8.1.2.3", level: 4, parent: "8.1.2",
  apqc: { pcf_id: 20615, name: "Develop IT visioning", definition: "Developing goals to define IT vision. Define and document ideas, direction, and activities which enable information technology to reach these goals." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to define IT vision", DEFINITION_CUE, 0.9, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_1_2_4: Element = {
  id: "8.1.2.4", level: 4, parent: "8.1.2",
  apqc: { pcf_id: 20616, name: "Outline IT service expectations", definition: "Defining a roadmap to meet organizational expectations from information technology services while considering how it will affect the business." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("outline", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet organizational expectations from information technology services while considering how it will affect the business", DEFINITION_CUE, 0.86, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
