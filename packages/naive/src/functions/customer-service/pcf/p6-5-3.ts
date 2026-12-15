// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e6_5_3: Element = {
  id: "6.5.3", level: 3, parent: "6.5",
  apqc: { pcf_id: 10403, name: "Measure customer satisfaction with products and services", definition: "Calculating satisfaction levels of customers with products/services. Obtain customer feedback on products/services, as well as the effectiveness of the advertising campaigns. Examine this information to reach meaningful conclusions, which could then be used to enhance the customer service operations." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.69), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reach meaningful conclusions , which could then be used to enhance the customer service operations", DEFINITION_CUE, 0.98),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.8","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"13.1.5","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"2.2.3","kind":"input"},{"to":"3.2.6","kind":"input"},{"to":"3.3.5","kind":"input"},{"to":"3.3.6","kind":"input"},{"to":"4.1.2","kind":"input"},{"to":"4.1.8","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.6","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

export const e6_5_3_1: Element = {
  id: "6.5.3.1", level: 4, parent: "6.5.3",
  apqc: { pcf_id: 11238, name: "Gather and solicit post-sale customer feedback on products and services", definition: "Obtaining customer feedback/review on the quality and utility derived from the products/services after the sale is complete. Use techniques such as surveys, feedback boxes, and user activity and usability tests." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.52), content: proposed("gather", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: proposed({"kind":"event","ref":"the products / services after the sale is complete"}, DEFINITION_CUE, 0.72),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_3_2: Element = {
  id: "6.5.3.2", level: 4, parent: "6.5.3",
  apqc: { pcf_id: 11239, name: "Solicit post-sale customer feedback on ad effectiveness", definition: "Assessing the influence of promotions on purchasing behavior. Use techniques such as surveys and product recognition tests, questionnaires or feedback flyers, and toll-free numbers in order to encourage customer interaction after the sale." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("encourage customer interaction after the sale", DEFINITION_CUE, 0.95, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_3_3: Element = {
  id: "6.5.3.3", level: 4, parent: "6.5.3",
  apqc: { pcf_id: 20117, name: "Solicit customer feedback on cross-channel experience", definition: "Engaging with the customer to understand their cross-channel experience. Find out what channels were effective and what areas need improvement." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to understand their cross - channel experience", DEFINITION_CUE, 0.99),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_3_4: Element = {
  id: "6.5.3.4", level: 4, parent: "6.5.3",
  apqc: { pcf_id: 11240, name: "Analyze product and service satisfaction data and identify improvement opportunities", definition: "Assessing the information collected on customer satisfaction levels with products/services in order to determine areas for improvement. Examine the data and information extracted from the customer feedback and reviews to measure the satisfaction levels of the customers. Identify opportunities that could enhance the customer satisfaction levels and the overall customer service strategy." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.68), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["the customer feedback"], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to measure the satisfaction levels of the customers", DEFINITION_CUE, 0.9, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e6_5_3_5: Element = {
  id: "6.5.3.5", level: 4, parent: "6.5.3",
  apqc: { pcf_id: 11241, name: "Provide feedback and insights to appropriate teams (product design/development, marketing, manufacturing)", definition: "Providing feedback from customers on products/services to the product management team. Analyze information collected through Gather and solicit post-sale customer feedback on products/services [11238]. Share with the product management team for consideration while improving existing offerings or developing new products/services." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.26), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
