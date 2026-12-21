// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E1_3_1, E1_3_3, E1_4_1 } from "../../strategy/pcf/handles.ts";
import { E2_1_1, E2_1_2, E2_2, E2_2_2, E2_2_3, E2_3_1, E2_3_2, E2_3_3 } from "./handles.ts";
import { E3_1_2, E3_2_1, E3_2_3, E3_3_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E8_5_1 } from "../../it/pcf/handles.ts";
import { E13_2_1 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 19669, name: "Generate new product/service concepts"
// APQC PCF 8.0, element 19669, definition: "Producing and defining ideologies for new product/service offerings."
export const e2_2_2: Element = {
  id: "2.2.2", level: 3, parent: E2_2,
  pcf_id: 19669,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("generate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E2_1_1,"kind":"input"},{"to":E3_3_8,"kind":"input"},{"to":E8_5_1,"kind":"input"},{"to":E1_3_3,"kind":"input"},{"to":E1_4_1,"kind":"input"},{"to":E2_1_2,"kind":"input"},{"to":E2_2_3,"kind":"input"},{"to":E2_3_1,"kind":"input"},{"to":E2_3_2,"kind":"input"},{"to":E3_1_2,"kind":"input"},{"to":E3_2_1,"kind":"input"},{"to":E3_2_3,"kind":"input"},{"to":E13_2_1,"kind":"input"},{"to":E1_3_1,"kind":"input"},{"to":E2_3_3,"kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

// APQC PCF 8.0, element 19986, name: "Gather new product/service ideas and requirements"
// APQC PCF 8.0, element 19986, definition: "Collecting necessary items, documents, regulatory requirements, etc., based on Generate and define new product/service ideas [19698]"
export const e2_2_2_1: Element = {
  id: "2.2.2.1", level: 4, parent: E2_2_2,
  pcf_id: 19986,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19987, name: "Analyze new product/service ideas and requirements"
// APQC PCF 8.0, element 19987, definition: "Assessing and reviewing the concepts and requirements of Generate and define new product/service ideas [19698]"
export const e2_2_2_2: Element = {
  id: "2.2.2.2", level: 4, parent: E2_2_2,
  pcf_id: 19987,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19988, name: "Evaluate new product/service inputs and requirements"
// APQC PCF 8.0, element 19988, definition: "Assessing and reviewing the required inputs and necessary elements such as automation, technology, hardware installation, regulatory requirements, certifications, etc., for new products/services through defined process and analysis."
export const e2_2_2_3: Element = {
  id: "2.2.2.3", level: 4, parent: E2_2_2,
  pcf_id: 19988,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 19989, name: "Formulate new product/service concepts"
// APQC PCF 8.0, element 19989, definition: "Devising ideas and elements necessary for thoughts on new product/service development."
export const e2_2_2_4: Element = {
  id: "2.2.2.4", level: 4, parent: E2_2_2,
  pcf_id: 19989,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("formulate", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 10068, name: "Identify potential improvements to existing products and services"
// APQC PCF 8.0, element 10068, definition: "Defining potential enhancements to current products/services in order to take advantage of a shift in market expectations. Identify how the existing line of products/services may be revised--through enhancements to individual solutions or across-the-board renovations--in order to capitalize on present opportunities in the market."
export const e2_2_2_5: Element = {
  id: "2.2.2.5", level: 4, parent: E2_2_2,
  pcf_id: 10068,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("capitalize on present opportunities in the market", DEFINITION_CUE, 1, ["grounded"]),
  arrows: hole("not derived yet"),
};
