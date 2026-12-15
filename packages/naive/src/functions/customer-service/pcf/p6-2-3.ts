// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_2_3: Element = {
  id: "6.2.3", level: 3, parent: "6.2",
  apqc: { pcf_id: 10389, name: "Manage customer complaints", definition: "Obtaining customer complaints online or by phone. Direct these complaints to higher- level representatives as appropriate. Resolve them. Respond to customers." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.3.5","kind":"input"},{"to":"6.5.5","kind":"input"},{"to":"3.3.6","kind":"input"},{"to":"13.7.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e6_2_3_1: Element = {
  id: "6.2.3.1", level: 4, parent: "6.2.3",
  apqc: { pcf_id: 10397, name: "Receive customer complaints", definition: "Receiving any complaints or grievances from customers for the organization's products/services. Receive objections, complaints, and criticism from customers regarding products/services through email, telephone, online forms, text messages, social media, in person, etc. Dedicate equipment, systems, and personnel." },
  verb: { generic: hole("not derived yet"), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"customers regarding products / services through email"}, DEFINITION_CUE, 0.79),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_2_3_2: Element = {
  id: "6.2.3.2", level: 4, parent: "6.2.3",
  apqc: { pcf_id: 10398, name: "Route customer complaints", definition: "Routing any complaints or grievances received from customers in order to address them in the most appropriate manner. Direct complaints to the best suited personnel or system. Implement a system or procedure capable of efficiently channeling the various objections, complaints, and criticism from customers over the offerings provided by the organization." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.69), content: proposed("route", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("customers in order to address them in the most appropriate manner", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_2_3_3: Element = {
  id: "6.2.3.3", level: 4, parent: "6.2.3",
  apqc: { pcf_id: 10399, name: "Resolve customer complaints", definition: "Resolving any customer complaints that are deemed to be sound and reasonable. Redress any objections, grievances, and complaints received from customers regarding the offerings provided by the organization. Identify the legitimate complaints, where the situation needs to be appropriately corrected. Deploy personnel who can rectify the issue within a stipulated time frame." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.62), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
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

export const e6_2_3_4: Element = {
  id: "6.2.3.4", level: 4, parent: "6.2.3",
  apqc: { pcf_id: 10400, name: "Respond to customer complaints", definition: "Responding to customer complaints including all activities necessitated to service any objections, complaints, or grievances with the most appropriate reply. Source the right information to formulate a response that eases the discomfort being experienced by the customer. (Closely coordinate with Resolve customer complaints [10399].)" },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.48), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to formulate a response that eases the discomfort being experienced by the customer", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_2_3_5: Element = {
  id: "6.2.3.5", level: 4, parent: "6.2.3",
  apqc: { pcf_id: 19072, name: "Analyze customer complaints and response/redressal", definition: "Analyzing complaint logs to provide input for continuous service improvement and customer profiling." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.39), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to provide input for continuous service improvement and customer profiling", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
