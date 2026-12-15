// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_2_3: Element = {
  id: "7.2.3", level: 3, parent: "7.2",
  apqc: { pcf_id: 20123, name: "Screen and select candidates", definition: "Evaluating and selecting potential employees through interviews, tests, etc." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.63), content: proposed("screen", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"interviews"}, DEFINITION_CUE, 1, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.5.7","kind":"mechanism"},{"to":"5.3.3","kind":"mechanism"},{"to":"5.4.2","kind":"mechanism"},{"to":"7.2.4","kind":"input"},{"to":"7.7.7","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"6.2.1","kind":"mechanism"},{"to":"7.7.3","kind":"input"},{"to":"7.7.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e7_2_3_1: Element = {
  id: "7.2.3.1", level: 4, parent: "7.2.3",
  apqc: { pcf_id: 10456, name: "Identify and deploy candidate selection tools", definition: "Identifying and implementing tools for the selection of candidates. Recognize candidate selection tools such as screening, telephone interviews, hiring manager interviews, drug testing, and skills assessment. Effectively deploy these tools to check if the candidates fit in the workplace or not, as well as to ensure workplace safety." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.63), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure workplace safety", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_2_3_2: Element = {
  id: "7.2.3.2", level: 4, parent: "7.2.3",
  apqc: { pcf_id: 10457, name: "Interview candidates", definition: "Assessing the candidates by their performance in the interviews. Conduct HR interview, technical interview, hiring manager interview, etc. Understand the mindset of the candidate, and comprehend his/her personal and professional lives." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("interview", NAME_PARSE, null, ["grounded"]) },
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

export const e7_2_3_3: Element = {
  id: "7.2.3.3", level: 4, parent: "7.2.3",
  apqc: { pcf_id: 10458, name: "Test candidates", definition: "Examining the candidates through tests. Prepare tools such as aptitude, technical, and grammar tests. Test the skills of the candidate through a written, oral, or computerized test." },
  verb: { generic: hole("not derived yet"), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"a written"}, DEFINITION_CUE, 0.84, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_2_3_4: Element = {
  id: "7.2.3.4", level: 4, parent: "7.2.3",
  apqc: { pcf_id: 10459, name: "Select and reject candidates", definition: "Approving the deserving candidates, and rejecting the others. Examining the performance of candidates. Ensure candidates would fit well with the organization. (Assess performance from Interview candidates [10457] and Test candidates [10458].)" },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("select", NAME_PARSE, null, ["grounded"]) },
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
