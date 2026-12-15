// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e10_3_3: Element = {
  id: "10.3.3", level: 3, parent: "10.3",
  apqc: { pcf_id: 19253, name: "Perform asset maintenance", definition: "Engaging in all aspects of asset maintenance. Ensure that all assets are functioning properly and to all specified codes and regulations where applicable. Maintenance includes all preventative, routine, and corrective activates." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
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

export const e10_3_3_1: Element = {
  id: "10.3.3.1", level: 4, parent: "10.3.3",
  apqc: { pcf_id: 10947, name: "Perform preventative asset maintenance", definition: "Performing prophylactic maintenance in an effort to avoid corrective or unplanned repairs." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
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

export const e10_3_3_2: Element = {
  id: "10.3.3.2", level: 4, parent: "10.3.3",
  apqc: { pcf_id: 19254, name: "Perform routine asset maintenance", definition: "Carrying out required maintenance to continue upkeep of equipment or assets." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to continue upkeep of equipment or assets", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e10_3_3_3: Element = {
  id: "10.3.3.3", level: 4, parent: "10.3.3",
  apqc: { pcf_id: 19255, name: "Perform corrective asset maintenance and repairs", definition: "Repairing or correcting faults that occur with an asset. This could be a break or other repairable damage." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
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

export const e10_3_3_4: Element = {
  id: "10.3.3.4", level: 4, parent: "10.3.3",
  apqc: { pcf_id: 19256, name: "Identify unplanned maintenance requirements", definition: "Realizing potential or current problems with assets that would require unplanned maintenance. Unplanned maintenance is a repair or change that needs to be made that is not preventative or routine." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e10_3_3_5: Element = {
  id: "10.3.3.5", level: 4, parent: "10.3.3",
  apqc: { pcf_id: 19257, name: "Perform unplanned maintenance and repairs", definition: "Performing repairs that occur outside of normal routine or preventative maintenance." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("maintain", NAME_PARSE, null) },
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
