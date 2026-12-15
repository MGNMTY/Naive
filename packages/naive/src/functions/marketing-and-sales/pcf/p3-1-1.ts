// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e3_1_1: Element = {
  id: "3.1.1", level: 3, parent: "3.1",
  apqc: { pcf_id: 10106, name: "Perform customer and market intelligence analysis", definition: "Gathering intelligence on the market and customers. Closely examine the inherent attributes and collective behavior of the various market and customer segments. Track trends in the market. Determine what drives the customers to make purchasing decisions in order to identify opportunities in the market." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.41), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("identify opportunities in the market", DEFINITION_CUE, 0.94, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.2.2","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.2.8","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"2.2.2","kind":"input"},{"to":"2.2.3","kind":"input"},{"to":"2.3.1","kind":"input"},{"to":"3.1.2","kind":"input"},{"to":"3.2.1","kind":"input"},{"to":"3.2.2","kind":"input"},{"to":"3.2.3","kind":"input"},{"to":"3.2.6","kind":"input"},{"to":"3.3.3","kind":"input"}], PAIRWISE_ARROWS, 1),
};

export const e3_1_1_1: Element = {
  id: "3.1.1.1", level: 4, parent: "3.1.1",
  apqc: { pcf_id: 10108, name: "Conduct customer and market research", definition: "Carrying out research studies to understand the behavior of customers and the realities of the market. Undertake research to understand the market conditions as well as the characteristics, drives, and desires of prospective customers. Gather highly contextualized intelligence through primary and secondary research methods, with the objective of gaining insights over how to best seize a market opportunity. Consider assistance from professional research services." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("conduct", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"primary"}, DEFINITION_CUE, 0.95, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to understand the behavior of customers and the realities of the market", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_1_1_1_1: Element = {
  id: "3.1.1.1.1", level: 5, parent: "3.1.1.1",
  apqc: { pcf_id: 10114, name: "Understand consumer needs and historical behaviors", definition: "Identifying the factors that drive the targeted market segment. Model customer purchasing patterns and forecast their future purchasing behavior." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.49), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

export const e3_1_1_1_2: Element = {
  id: "3.1.1.1.2", level: 5, parent: "3.1.1.1",
  apqc: { pcf_id: 21424, name: "Predict customer purchasing behavior", definition: "Using customer segmentation tools to examine past customer behavior to predict future purchasing patterns." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.51), content: proposed("predict", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"customer segmentation tools to examine past customer behavior to predict future purchasing patterns"}, DEFINITION_CUE, 0.9, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_1_1_2: Element = {
  id: "3.1.1.2", level: 4, parent: "3.1.1",
  apqc: { pcf_id: 10109, name: "Identify market segments", definition: "Identifying a section of the customer population to target for marketing products/services. Create segments within the customer population for targeted marketing campaigns, which increase the efficacy of marketing outlay. Determine the right customer segments, craft effective marketing messages, and efficiently communicate them. Determine the optimal pricing mix. Consider assistance from professional services for market segmentation studies, with coordination and oversight from the marketing/sales functions." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to target for marketing products / services", DEFINITION_CUE, 0.92),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_1_1_2_1: Element = {
  id: "3.1.1.2.1", level: 5, parent: "3.1.1.2",
  apqc: { pcf_id: 10115, name: "Determine market share gain/loss", definition: "Determining the increase or decrease of the company's sales volume in the targeted markets. Conduct an analysis to determine the factors and underlying causes that affect the changes in the demand for products or services offered. Consider changes in offerings or in the business strategy to regain or increase the market share." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.66), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to regain or increase the market share", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_1_1_3: Element = {
  id: "3.1.1.3", level: 4, parent: "3.1.1",
  apqc: { pcf_id: 10110, name: "Analyze market and industry trends", definition: "Examining large-scale shifts and trends, with relevance to the organization's products/services. Vet the industrial and larger market landscape to identify broad-based movements that could have a direct or tangential impact on the uptake of the organization's products/services. Examine, among other things, the market capitalization of similar products, the profitability of organizations offering competing products/services, the stock price of key vendors/suppliers in the organizational value-chain, the rate and scale of innovation activity in the organization's product/service category, the price and availability of raw materials, and the shelf-life of similar products/services. Conduct primary and secondary research and consider enlisting professional services." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify broad - based movements that could have a direct or tangential impact on the uptake of the organization 's products / services", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_1_1_4: Element = {
  id: "3.1.1.4", level: 4, parent: "3.1.1",
  apqc: { pcf_id: 10111, name: "Analyze competing organizations, competitive/substitute products/services", definition: "Examining the strengths and weaknesses of competing organizations. Assess competing organizations for offerings, product strategy, marketing and delivery channels, etc. Analyze the usability experience, durability, USP, and other key attributes of competing and substitute products. Gather competitive intelligence and consider enlisting professional services." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e3_1_1_5: Element = {
  id: "3.1.1.5", level: 4, parent: "3.1.1",
  apqc: { pcf_id: 10112, name: "Evaluate existing products/services", definition: "Examining the brands owned and products offered in the market. Determine the relative position of the existing products/brands in the marketplace." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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

export const e3_1_1_6: Element = {
  id: "3.1.1.6", level: 4, parent: "3.1.1",
  apqc: { pcf_id: 10113, name: "Assess internal and external business environment", definition: "Understanding the culture and environment in which you're operating. Analyze how internal decision-making, thought processes, financial circumstances, and more affect the ability to bring new products to market. Survey or analyze the market into which the products would be introduced." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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
