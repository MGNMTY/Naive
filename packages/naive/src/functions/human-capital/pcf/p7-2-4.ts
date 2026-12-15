// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_2_4: Element = {
  id: "7.2.4", level: 3, parent: "7.2",
  apqc: { pcf_id: 10443, name: "Manage new hire/re-hire", definition: "Creating and making job offers to the selected candidates. Fairly negotiate the job offers. Agree on terms with the candidate to complete the hiring process." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to complete the hiring process", DEFINITION_CUE, 0.93, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"7.7.3","kind":"input"},{"to":"7.7.4","kind":"input"},{"to":"7.7.7","kind":"input"},{"to":"7.7.8","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e7_2_4_1: Element = {
  id: "7.2.4.1", level: 4, parent: "7.2.4",
  apqc: { pcf_id: 10463, name: "Draw up and make offer", definition: "Compiling job-related information for the selected candidates in order to make up a job. Include information about the job description, reporting relationship, salary, bonus potential, benefits, and vacation allotment." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.69), content: proposed("draw", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_4_2: Element = {
  id: "7.2.4.2", level: 4, parent: "7.2.4",
  apqc: { pcf_id: 10464, name: "Negotiate offer", definition: "Negotiating an offer with selected candidates. Discuss the job offer with the candidate to ensure a mutual understanding." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.83, ["stable"]), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure a mutual understanding", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_2_4_3: Element = {
  id: "7.2.4.3", level: 4, parent: "7.2.4",
  apqc: { pcf_id: 10465, name: "Hire candidate", definition: "Wrapping up the process for hiring candidates. Agree to all hiring terms and conditions. Have the candidate accept and sign the job offer." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.49), content: proposed("hire", NAME_PARSE, null, ["grounded"]) },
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
