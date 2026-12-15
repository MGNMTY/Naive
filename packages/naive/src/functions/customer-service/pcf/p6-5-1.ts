// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_5_1: Element = {
  id: "6.5.1", level: 3, parent: "6.5",
  apqc: { pcf_id: 10401, name: "Measure customer satisfaction with customer problems, requests, and inquiries handling", definition: "Calculating satisfaction levels of customers by effectively evaluating the process of handling requests/inquiries of customers. Effectively calculate the performance of customer-requests/inquiries handling and resolution. Obtain information regarding requests/inquiries handling and resolution through customer feedback. Use it to explore new ideas and opportunities for enhanced customer requests/inquiries handling and resolution process." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["customer feedback"], DEFINITION_CUE, 0.93, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to explore new ideas and opportunities for enhanced customer requests / inquiries handling and resolution process", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.8","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"3.3.5","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"8.7.2","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.4.4","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"13.1.4","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"13.8.11","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.7","kind":"input"},{"to":"3.1.1","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

export const e6_5_1_1: Element = {
  id: "6.5.1.1", level: 4, parent: "6.5.1",
  apqc: { pcf_id: 11687, name: "Solicit customer feedback on customer service experience", definition: "Creating an avenue for which the customer can provide feedback on their experience with how their inquiry, problem, or request was handled." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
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

export const e6_5_1_2: Element = {
  id: "6.5.1.2", level: 4, parent: "6.5.1",
  apqc: { pcf_id: 11688, name: "Analyze customer service data and identify improvement opportunities", definition: "Reviewing customer service feedback to identify areas in which improvements can be made. Engage with management to discuss issues." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.46), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify areas in which improvements can be made", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_1_3: Element = {
  id: "6.5.1.3", level: 4, parent: "6.5.1",
  apqc: { pcf_id: 18126, name: "Provide customer feedback to product management on customer service experience", definition: "Handing over data to management to analyze common issues in regards to customer service." },
  verb: { generic: hole("not derived yet"), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
