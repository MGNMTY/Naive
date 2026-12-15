// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e2_2_1: Element = {
  id: "2.2.1", level: 3, parent: "2.2",
  apqc: { pcf_id: 10065, name: "Perform discovery research", definition: "Coordinating R&D activity to identify new technologies to integrate into the revamped portfolio of products/services. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct early-stage R&D activity to close gaps between existing solution offerings and changing market expectations. Triangulate appropriate technologies that can support the development of a revised product/service portfolio." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.43), content: proposed("perform", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to close gaps between existing solution offerings and changing market expectations", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"2.2.2","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"2.2.3","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"3.2.1","kind":"input"},{"to":"8.5.1","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"8.2.1","kind":"input"},{"to":"8.6.4","kind":"input"},{"to":"1.2.8","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

export const e2_2_1_1: Element = {
  id: "2.2.1.1", level: 4, parent: "2.2.1",
  apqc: { pcf_id: 10070, name: "Identify new technologies", definition: "Determining new technologies to revise the portfolio of solution offerings. Identify recently developed technological advances that can be leveraged in the development or advancement of the organization's product/service portfolio. Enlist senior management in conjunction with personnel responsible for the design, processing, and delivery of products/services. Have the organization's research division(s) carry out the process." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to revise the portfolio of solution offerings", DEFINITION_CUE, 0.93, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e2_2_1_2: Element = {
  id: "2.2.1.2", level: 4, parent: "2.2.1",
  apqc: { pcf_id: 10071, name: "Develop new technologies", definition: "Developing new technologies from scratch to integrate into a revised portfolio of solutions. Develop new technological processes, models, and/or implements in- house, with the objective of improving existing solutions or creating new ones. Consider market realities, as well as the portfolio of products/services. Assess the results in conjunction with senior executives and personnel responsible for the design, processing, and delivery of these solutions. Engage the R&D function, and consider external sources such as offshore providers, specialized research agencies, and crowdsourcing communities." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e2_2_1_3: Element = {
  id: "2.2.1.3", level: 4, parent: "2.2.1",
  apqc: { pcf_id: 10072, name: "Assess feasibility of integrating new leading technologies into product/service concepts", definition: "Appraising the feasibility of integrating new technologies, whether developed as a custom solution or adopted from an external source, into revised portfolio of solution offerings. Examine recently developed technological advances for suitability to incorporate them into the concept of revised and/or new solution offerings. Enlist senior management, in consultation with in-house personnel responsible for the design, processing, and delivery of these solutions, as well as key supply-chain stakeholders." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["an external source"], DEFINITION_CUE, 0.72, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to incorporate them into the concept of revised and/or new solution offerings", DEFINITION_CUE, 0.85, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
