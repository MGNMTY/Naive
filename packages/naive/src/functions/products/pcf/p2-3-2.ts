// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e2_3_2: Element = {
  id: "2.3.2", level: 3, parent: "2.3",
  apqc: { pcf_id: 19996, name: "Test market for new or revised products and services", definition: "Expanding on the marketplace analysis that took place earlier in the product development lifecycle by testing the market against offerings. The results from this in- depth analysis will help the organization finalize product/service characteristics and technical requirements and also identify any needed changes in the manufacturing and delivery processes that support market delivery. To prepare a detailed market study that accounts for any changes in the global environment, the organization may want to conduct a series of interviews, workshops, and focus groups with potential and existing customers." },
  verb: { generic: hole("not derived yet"), content: proposed("test", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("this in- depth analysis will help the organization finalize product / service characteristics", DEFINITION_CUE, 0.93),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"2.2.3","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"3.2.3","kind":"input"},{"to":"3.3.6","kind":"input"},{"to":"4.1.1","kind":"input"},{"to":"5.1.2","kind":"input"},{"to":"5.3.1","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"13.8.10","kind":"input"},{"to":"1.3.7","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"3.2.6","kind":"input"},{"to":"8.5.1","kind":"input"},{"to":"13.4.1","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

export const e2_3_2_1: Element = {
  id: "2.3.2.1", level: 4, parent: "2.3.2",
  apqc: { pcf_id: 10093, name: "Prepare detailed market study", definition: "Composing a detailed study of the market ecosystem in light of new products/services. Conduct a detailed analysis of the targeted market(s) in order to Introduce new products/services [10077]. Examine the competition, market size and growth rate, market trends, customer segments and their characteristics, market influencers, distribution channels, and profitability. Enlist in-house marketing and/or solutioning teams, or outsource to specialized professional services agencies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("prepare", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e2_3_2_2: Element = {
  id: "2.3.2.2", level: 4, parent: "2.3.2",
  apqc: { pcf_id: 10094, name: "Conduct customer tests and interviews", definition: "Conducting both qualitative and quantitative studies to determine the fit between the newly developed products/services and the customers. Conduct external tests of the new product/service, and then refine them to maximize the customer uptake. Gather feedback from prospective customers and targeted populations by conducting surveys, focus groups, interviews, and detailed studies. Enlist professional services such as public relations or market research organizations." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.57), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine the fit between the newly developed products / services and the customers", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e2_3_2_3: Element = {
  id: "2.3.2.3", level: 4, parent: "2.3.2",
  apqc: { pcf_id: 10095, name: "Finalize product/service characteristics and business cases", definition: "Finalizing the characteristics of new products/services by appropriately weighing feedback from prospective customers against a cost-benefit analysis in order to produce a profitable business proposition. Refine the attributes of the newly developed products/services, in light of the feedback and insights collected during Conduct customer tests and interviews [10094]. Revisit the high-level business case to justify the resources assigned to the product/service project against the anticipated benefits." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.53), content: proposed("finalize", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to justify the resources assigned to the product / service project against the anticipated benefits", DEFINITION_CUE, 0.99),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e2_3_2_4: Element = {
  id: "2.3.2.4", level: 4, parent: "2.3.2",
  apqc: { pcf_id: 10096, name: "Finalize technical requirements", definition: "Reassessing the technical requirements in light of the final product/service attributes. Revisit the technical assessment to revalidate the organization's capacity for progressing with new product/service projects, in light of the revised product/service characteristics." },
  verb: { generic: hole("not derived yet"), content: proposed("finalize", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to revalidate the organization 's capacity for progressing with new product / service projects", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
