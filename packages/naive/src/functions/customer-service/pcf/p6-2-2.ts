// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_2_2: Element = {
  id: "6.2.2", level: 3, parent: "6.2",
  apqc: { pcf_id: 10388, name: "Manage customer service problems, requests, and inquiries", definition: "Handling the requests and inquiries from customers that seek information regarding the organization's products/services. Obtain the customer requests online and by phone. Direct these requests to higher-level representatives. Approve requests, and respond to customers." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.3.5","kind":"input"},{"to":"5.4.2","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e6_2_2_1: Element = {
  id: "6.2.2.1", level: 4, parent: "6.2.2",
  apqc: { pcf_id: 10394, name: "Receive customer problems, requests, and inquiries", definition: "Receiving requests for information from customers over multiple channels. Receive various requests and inquiries from customers regarding products/services. Accept these inquiries through channels such as email, telephone, online forms, text messages, social media, and in person. Supply dedicated equipment, systems, and personnel." },
  verb: { generic: hole("not derived yet"), content: proposed("receive", NAME_PARSE, null, ["grounded"]) },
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

export const e6_2_2_2: Element = {
  id: "6.2.2.2", level: 4, parent: "6.2.2",
  apqc: { pcf_id: 13482, name: "Analyze problems, requests, and inquiries", definition: "Analyzing various requests and inquiries from customers regarding products/services. Provide answers and offerings to satisfy the customer's needs." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["customers regarding products / services"], DEFINITION_CUE, 0.75),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to satisfy the customer 's needs", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_2_2_3: Element = {
  id: "6.2.2.3", level: 4, parent: "6.2.2",
  apqc: { pcf_id: 10395, name: "Resolve customer problems, requests, and inquiries", definition: "Routing customer inquiries in order to service them with the most apposite response. Direct customer inquires to the best suited personnel or system. Have a system or procedure capable of efficiently channeling these requests." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.55), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("service them with the most apposite response", DEFINITION_CUE, 0.86, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_2_2_4: Element = {
  id: "6.2.2.4", level: 4, parent: "6.2.2",
  apqc: { pcf_id: 10396, name: "Respond to customer problems, requests, and inquiries", definition: "Responding to customer requests by email, conversation, interactive voice response, mail, etc. with the most appropriate reply. Instill a robust process to locate the right information for a solution to a customer's problem." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("respond", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to locate the right information for a solution to a customer 's problem", DEFINITION_CUE, 0.77),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_2_2_5: Element = {
  id: "6.2.2.5", level: 4, parent: "6.2.2",
  apqc: { pcf_id: 16928, name: "Identify and capture upsell/cross-sell opportunities", definition: "Utilizing customer inquiries as opportunities to either provide a comparable service to the one in question, offer additional complimentary service, or suggest a service that is better than what was initially offered." },
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e6_2_2_6: Element = {
  id: "6.2.2.6", level: 4, parent: "6.2.2",
  apqc: { pcf_id: 16937, name: "Deliver opportunity to sales team", definition: "Providing possible sales leads to the sales team in an effort to garner more business opportunities." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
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
