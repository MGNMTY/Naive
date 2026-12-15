// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e2_2_2: Element = {
  id: "2.2.2", level: 3, parent: "2.2",
  apqc: { pcf_id: 19669, name: "Generate new product/service concepts", definition: "Producing and defining ideologies for new product/service offerings." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("generate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"2.1.1","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"8.5.1","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"1.4.1","kind":"input"},{"to":"2.1.2","kind":"input"},{"to":"2.2.3","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"2.3.2","kind":"input"},{"to":"3.1.2","kind":"input"},{"to":"3.2.1","kind":"input"},{"to":"3.2.3","kind":"input"},{"to":"13.2.1","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"2.3.3","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

export const e2_2_2_1: Element = {
  id: "2.2.2.1", level: 4, parent: "2.2.2",
  apqc: { pcf_id: 19986, name: "Gather new product/service ideas and requirements", definition: "Collecting necessary items, documents, regulatory requirements, etc., based on Generate and define new product/service ideas [19698]" },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_2_2: Element = {
  id: "2.2.2.2", level: 4, parent: "2.2.2",
  apqc: { pcf_id: 19987, name: "Analyze new product/service ideas and requirements", definition: "Assessing and reviewing the concepts and requirements of Generate and define new product/service ideas [19698]" },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_2_3: Element = {
  id: "2.2.2.3", level: 4, parent: "2.2.2",
  apqc: { pcf_id: 19988, name: "Evaluate new product/service inputs and requirements", definition: "Assessing and reviewing the required inputs and necessary elements such as automation, technology, hardware installation, regulatory requirements, certifications, etc., for new products/services through defined process and analysis." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_2_4: Element = {
  id: "2.2.2.4", level: 4, parent: "2.2.2",
  apqc: { pcf_id: 19989, name: "Formulate new product/service concepts", definition: "Devising ideas and elements necessary for thoughts on new product/service development." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("formulate", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_2_5: Element = {
  id: "2.2.2.5", level: 4, parent: "2.2.2",
  apqc: { pcf_id: 10068, name: "Identify potential improvements to existing products and services", definition: "Defining potential enhancements to current products/services in order to take advantage of a shift in market expectations. Identify how the existing line of products/services may be revised--through enhancements to individual solutions or across-the-board renovations--in order to capitalize on present opportunities in the market." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("capitalize on present opportunities in the market", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
