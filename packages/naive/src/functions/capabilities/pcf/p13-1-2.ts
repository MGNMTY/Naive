// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_1_2: Element = {
  id: "13.1.2", level: 3, parent: "13.1",
  apqc: { pcf_id: 16384, name: "Define and manage process frameworks", definition: "Determining and organizing the structural composition of business processes. Design, establish, and administer the framework. Identify any cross-functional processes that are mandatory for achieving business excellence." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.5.7","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"3.5.4","kind":"control"},{"to":"4.3.2","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"8.7.8","kind":"control"},{"to":"9.6.1","kind":"control"},{"to":"3.5.8","kind":"control"},{"to":"4.2.4","kind":"control"},{"to":"6.2.2","kind":"control"},{"to":"6.3.2","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"9.2.1","kind":"control"},{"to":"9.2.3","kind":"control"},{"to":"9.6.2","kind":"control"}], PAIRWISE_ARROWS, 0.96),
};

export const e13_1_2_1: Element = {
  id: "13.1.2.1", level: 4, parent: "13.1.2",
  apqc: { pcf_id: 16385, name: "Establish and maintain process framework", definition: "Defining and managing the framework that outlines the required business processes of the organization, key elements, and how they should interact. Institute strategy infrastructure and product, operations, and enterprise management." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.58), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e13_1_2_2: Element = {
  id: "13.1.2.2", level: 4, parent: "13.1.2",
  apqc: { pcf_id: 16386, name: "Identify cross-functional processes", definition: "Recognizing the different functional areas working on the same project or goal." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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
