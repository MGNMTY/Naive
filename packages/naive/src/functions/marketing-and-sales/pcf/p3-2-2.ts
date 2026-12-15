// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE } from "../../metamodel/sources.ts";

export const e3_2_2: Element = {
  id: "3.2.2", level: 3, parent: "3.2",
  apqc: { pcf_id: 11445, name: "Develop and manage brands", definition: "Defining and overseeing the positioning, value proposition, and governance of brands to ensure a consistent identity, clear differentiation, and alignment with overall marketing direction and business objectives across markets and offerings." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure a consistent identity", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_2_2_1: Element = {
  id: "3.2.2.1", level: 4, parent: "3.2.2",
  apqc: { pcf_id: 19640, name: "Conduct brand level social sentiment analysis", definition: "Analyzing external social and digital feedback related to brands to assess public perception, sentiment trends, and emerging reputation risks or opportunities, and to inform brand positioning and management decisions." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.48), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to assess public perception , sentiment trends", DEFINITION_CUE, 0.94),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_2_2_2: Element = {
  id: "3.2.2.2", level: 4, parent: "3.2.2",
  apqc: { pcf_id: 11446, name: "Develop marketing strategy for new and existing brands", definition: "Defining brand-specific marketing direction, priorities, and strategic choices to support brand introduction, growth, positioning, and ongoing performance within the broader marketing strategy." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support brand introduction", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_2_2_3: Element = {
  id: "3.2.2.3", level: 4, parent: "3.2.2",
  apqc: { pcf_id: 11447, name: "Define brand equity position", definition: "Establishing the desired brand value, differentiation, and market perception relative to competitors and target audiences, including the attributes and associations the brand is intended to represent." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e3_2_2_4: Element = {
  id: "3.2.2.4", level: 4, parent: "3.2.2",
  apqc: { pcf_id: 11448, name: "Assess brand performance management", definition: "Evaluating brand performance against defined objectives and expectations to inform brand positioning adjustments, investment decisions, and ongoing brand management actions." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to inform brand positioning adjustments , investment decisions , and ongoing brand management actions", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
