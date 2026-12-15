// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_2_6: Element = {
  id: "1.2.6", level: 3, parent: "1.2",
  apqc: { pcf_id: 10042, name: "Develop and set organizational objectives", definition: "Developing overall goals for the organization that helps in accomplishing its mission. Formulate organization-wide targets in the near to middle term, which will accumulate and propel the organization to realize its long-term objectives, as outlined in Develop an overall mission statement [10037]. Enlist business unit heads or equivalent personnel, in close collaboration with senior management executives." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.4.2","kind":"control"},{"to":"5.3.3","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e1_2_6_1: Element = {
  id: "1.2.6.1", level: 4, parent: "1.2.6",
  apqc: { pcf_id: 19953, name: "Identify organizational objectives", definition: "Creating and developing strategic objectives that establishes a process to outline expected outcomes and guide employees' efforts." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to outline expected outcomes and guide employees ' efforts", DEFINITION_CUE, 0.99),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_2_6_2: Element = {
  id: "1.2.6.2", level: 4, parent: "1.2.6",
  apqc: { pcf_id: 19954, name: "Establish baseline metrics", definition: "Establishing baselines that provide standards for assessing performance. Create metrics and KPI's for various functions/processes/activities based on organizational goals." },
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

export const e1_2_6_3: Element = {
  id: "1.2.6.3", level: 4, parent: "1.2.6",
  apqc: { pcf_id: 19955, name: "Monitor performance against objective", definition: "Defining methodology and frequency of assessment for measuring and monitoring performance of various functions/processes/activities against standard set goals." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("monitor", NAME_PARSE, null, ["grounded"]) },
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
