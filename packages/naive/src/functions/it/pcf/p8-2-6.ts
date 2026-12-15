// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_2_6: Element = {
  id: "8.2.6", level: 3, parent: "8.2",
  apqc: { pcf_id: 20693, name: "Manage IT value portfolio", definition: "Creating and establishing the value portfolio. Defining, analyzing, and examining the value of projects, investments, and activities of the IT function." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.10","kind":"input"},{"to":"1.3.3","kind":"input"}], PAIRWISE_ARROWS, 0.96),
};

export const e8_2_6_1: Element = {
  id: "8.2.6.1", level: 4, parent: "8.2.6",
  apqc: { pcf_id: 20694, name: "Assess performance against IT service and project value criteria", definition: "Process of evaluating performance to collect and analyze IT services and projects. Ensure expected IT service and project value based on established criteria." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_6_2: Element = {
  id: "8.2.6.2", level: 4, parent: "8.2.6",
  apqc: { pcf_id: 20695, name: "Quantify value of IT service and project portfolio investments", definition: "Evaluate the value of the investments, projects, and activities of IT function by assigning it a quantifiable value with a profitable return to business operations." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("quantify", NAME_PARSE, null, ["grounded"]) },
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

export const e8_2_6_3: Element = {
  id: "8.2.6.3", level: 4, parent: "8.2.6",
  apqc: { pcf_id: 20696, name: "Communicate business technology value contribution", definition: "Conveying the value addition through adopting technology targeting towards integrated profitable business operations." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("adopting technology targeting towards integrated profitable business operations", DEFINITION_CUE, 0.73, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_2_6_4: Element = {
  id: "8.2.6.4", level: 4, parent: "8.2.6",
  apqc: { pcf_id: 20697, name: "Determine and implement IT portfolio adjustments", definition: "Determining and implementing IT investments, projects, and activities based on trending technological advancements in the existing environment in order to achieve overall business objectives." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve overall business objectives", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
