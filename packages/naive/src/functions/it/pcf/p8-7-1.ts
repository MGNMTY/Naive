// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_7_1: Element = {
  id: "8.7.1", level: 3, parent: "8.7",
  apqc: { pcf_id: 20867, name: "Define and establish service delivery strategy", definition: "Defining and establishing strategy for delivering IT services and solutions to the users. Design an IT service delivery model that defines the processes and procedures needed to deliver the IT services and solutions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver the IT services and solutions", DEFINITION_CUE, 0.91, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.4.2","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"8.7.8","kind":"control"},{"to":"5.3.4","kind":"control"},{"to":"6.2.1","kind":"control"},{"to":"8.5.5","kind":"control"},{"to":"8.7.3","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"8.1.6","kind":"control"},{"to":"8.2.5","kind":"control"},{"to":"8.7.7","kind":"control"},{"to":"13.1.4","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_7_1_1: Element = {
  id: "8.7.1.1", level: 4, parent: "8.7.1",
  apqc: { pcf_id: 20868, name: "Assess business objectives and IT service delivery", definition: "Assessing the goals and objectives of IT service delivery and how it contributes to the overall business objectives. Align with the business objectives of the organization." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_1_2: Element = {
  id: "8.7.1.2", level: 4, parent: "8.7.1",
  apqc: { pcf_id: 20869, name: "Define IT service delivery portfolio", definition: "Creating and establishing a repository of IT service delivery offerings." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_1_3: Element = {
  id: "8.7.1.3", level: 4, parent: "8.7.1",
  apqc: { pcf_id: 20870, name: "Create and maintain IT service delivery model", definition: "Design and maintaining an IT service delivery model that defines the processes and procedures needed to deliver the IT services and solutions." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver the IT services and solutions", DEFINITION_CUE, 0.95, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_7_1_4: Element = {
  id: "8.7.1.4", level: 4, parent: "8.7.1",
  apqc: { pcf_id: 20871, name: "Determine IT service delivery locations and activities", definition: "Determining locations and types of IT services and solutions which need to be delivered." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_7_1_5: Element = {
  id: "8.7.1.5", level: 4, parent: "8.7.1",
  apqc: { pcf_id: 20872, name: "Define IT service delivery sourcing strategy", definition: "Defining a strategy for sourcing delivery of IT services and solutions. Examine the pros and cons of various sources that can support the delivery process. Select the most feasible and cost-effective sources." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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
