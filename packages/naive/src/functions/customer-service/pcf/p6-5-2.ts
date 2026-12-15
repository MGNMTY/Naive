// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_5_2: Element = {
  id: "6.5.2", level: 3, parent: "6.5",
  apqc: { pcf_id: 10402, name: "Measure customer satisfaction with customer- complaint handling and resolution", definition: "Measuring the satisfaction level of customers as pertains to how their complaints are handled and resolved. This process element requires the organization to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention. The feedback received can be used to develop concepts for new opportunities to boost the level of customer satisfaction." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to estimate the customers level of fulfillment with the process reconciling their complaints and towards the objective of ensuring customer retention", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.8","kind":"input"},{"to":"3.3.5","kind":"input"},{"to":"3.3.6","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"3.1.1","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"13.1.4","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.4.4","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"2.2.2","kind":"input"},{"to":"2.2.3","kind":"input"},{"to":"11.3.1","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

export const e6_5_2_1: Element = {
  id: "6.5.2.1", level: 4, parent: "6.5.2",
  apqc: { pcf_id: 11236, name: "Solicit customer feedback on complaint handling and resolution", definition: "Requesting customer feedback on the process of handling and resolving customer complaints. Obtain information about the effectiveness and performance of the customer complaint handling process from the customers through various means (e.g., online and by phone)." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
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

export const e6_5_2_2: Element = {
  id: "6.5.2.2", level: 4, parent: "6.5.2",
  apqc: { pcf_id: 11237, name: "Analyze customer complaint data and identify improvement opportunities", definition: "Examining the information obtained through handling and resolving complaints for development/improvement opportunities. Categorize the customer complaints data on the basis of speed, accuracy, courtesy, price, product choice, availability, hours, location, etc. Determine complaint patterns in order to diagnose areas needing enhancement." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("diagnose areas needing enhancement", DEFINITION_CUE, 0.88, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_2_3: Element = {
  id: "6.5.2.3", level: 4, parent: "6.5.2",
  apqc: { pcf_id: 11689, name: "Identify common customer complaints", definition: "Determining complaint patterns in order to identify common issues. Document common problems for correction." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.67), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("identify common issues", DEFINITION_CUE, 0.89, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
