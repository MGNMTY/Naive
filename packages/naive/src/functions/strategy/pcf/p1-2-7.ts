// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_2_7: Element = {
  id: "1.2.7", level: 3, parent: "1.2",
  apqc: { pcf_id: 10043, name: "Formulate business unit strategies", definition: "Charting a strategic course for business units in order to leverage opportunities, sidestep hurdles, and create synergies among each other. Create strategic road maps for the organization's units--in light of their individual resources and requirements, as well as their relationships with other business units--to achieve organizational goals." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("formulate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("achieve organizational goals", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e1_2_7_1: Element = {
  id: "1.2.7.1", level: 4, parent: "1.2.7",
  apqc: { pcf_id: 19956, name: "Analyze business unit strategies", definition: "Assessing the performance of a business unit against set organizational goals which are based on pre-defined metrics collected through various business unit operations." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_7_2: Element = {
  id: "1.2.7.2", level: 4, parent: "1.2.7",
  apqc: { pcf_id: 19957, name: "Identify core competency for each business unit", definition: "Determining the resources and skills of each business unit based on knowledge and technical capacity. Enable business units to meet customer needs and grow in a competitive marketplace." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["knowledge"], DEFINITION_CUE, 0.89, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet customer needs", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_2_7_3: Element = {
  id: "1.2.7.3", level: 4, parent: "1.2.7",
  apqc: { pcf_id: 19958, name: "Refine business unit strategies in support of organizational strategy", definition: "Evaluating existing business unit strategy based on the company's strategy and eliminate unwanted/unnecessary resources/elements and re-consider necessary resources to meet the overall company's strategy." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the overall company 's strategy", DEFINITION_CUE, 0.85),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
