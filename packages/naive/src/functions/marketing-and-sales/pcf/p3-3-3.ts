// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e3_3_3: Element = {
  id: "3.3.3", level: 3, parent: "3.3",
  apqc: { pcf_id: 20593, name: "Develop and manage pricing", definition: "Determining and maintaining a pricing mechanism based on forecasted sales and that enables a pricing equilibrium for the lifecycles of products/services. Create a pricing mechanism, factoring in attributes relating to the market, customers, sales, and the cost of production. Implement this pricing mechanism over all products/services. Analyze its performance, and adjust accordingly." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["forecasted sales"], DEFINITION_CUE, 0.96, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.5.6","kind":"control"},{"to":"3.5.8","kind":"control"},{"to":"10.4.3","kind":"control"}], PAIRWISE_ARROWS, 0.97),
};

export const e3_3_3_1: Element = {
  id: "3.3.3.1", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 20009, name: "Understand resource requirements for each product/service and delivery channel/method", definition: "Determining the production and distribution costs for each product or service, and each channel or method as factors in determining overall pricing." },
  verb: { generic: hole("not derived yet"), content: proposed("understand", NAME_PARSE, null, ["grounded"]) },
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

export const e3_3_3_2: Element = {
  id: "3.3.3.2", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 18948, name: "Determine corporate incentives", definition: "Introducing financial inducements, such as discounts, to distributors, resellers or vendors as a motivation to prioritize selling company's products or services over those of its competitors." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.7, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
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

export const e3_3_3_3: Element = {
  id: "3.3.3.3", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 10163, name: "Determine pricing based on volume/unit forecast", definition: "Establishing a dynamic pricing mechanism for the organization's offerings that is supported by the number of units in production. Outline a system for determining the optimum price point for each product/service. Based this model on an estimation of the volume of anticipated sales for each offering and variable costs." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: proposed(["volume / unit forecast"], DEFINITION_CUE, 0.99),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_3_3_4: Element = {
  id: "3.3.3.4", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 10164, name: "Execute pricing plan", definition: "Implementing the pricing mechanism to determine prices for all individual offerings in the organizational portfolio. Calculate the prices of all offerings based on the established methodology and/or formulaic structure." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.48), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine prices for all individual offerings in the organizational portfolio", DEFINITION_CUE, 0.84, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_3_3_5: Element = {
  id: "3.3.3.5", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 10165, name: "Evaluate pricing performance", definition: "Examining the efficiency of pricing with the objective of identifying any divergence from the equilibrium prices and avoiding any deadweight loss. Gauge the performance of the pricing plan by tracking growth in the revenue and/or customer uptake, secured as a result of new prices. Measure the performance of pricing by periodically checking the profits generated from the sale of each of the organization's offerings against the backdrop of any events that may have influenced the uptake of a certain good/service by the customer base." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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

export const e3_3_3_6: Element = {
  id: "3.3.3.6", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 10166, name: "Refine pricing as needed", definition: "Refining the pricing mechanism to create equitable prices for all products/services with the objective of maximizing the profits and/or customer uptake of these offerings. Reconcile the pricing mechanism in order to achieve equilibrium pricing. Adjust the prices for all of the organization's offerings, using the insights gleaned from examining how much profit or customer uptake is generated by the present pricing strategy." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("refine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["examining how much profit"], DEFINITION_CUE, 0.87, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to create equitable prices for all products / services with the objective of maximizing the profits and/or customer uptake of these offerings", DEFINITION_CUE, 1),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_3_3_7: Element = {
  id: "3.3.3.7", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 11495, name: "Implement promotional pricing programs", definition: "Managing schemes that offer lower pricing for a limited time as a promotional and sales incentive when launching a new product or a service." },
  verb: { generic: hole("not derived yet"), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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

export const e3_3_3_8: Element = {
  id: "3.3.3.8", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 11496, name: "Implement other retail pricing programs", definition: "Determining the optimum consumer pricing for each product or service at the point of sale, based on production and distribution costs and estimated sales volume." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.74, ["stable"]), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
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

export const e3_3_3_9: Element = {
  id: "3.3.3.9", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 11497, name: "Communicate and implement price changes", definition: "Assigning new prices or pricing adjustments to products or services to replace the original base prices. Update the prices in product catalogs and databases, and disseminate the information through all involved distribution and marketing channels." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("communicate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to replace the original base prices", DEFINITION_CUE, 0.81, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_3_3_10: Element = {
  id: "3.3.3.10", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 17684, name: "Achieve regulatory approval for pricing", definition: "Obtaining internal price approvals and governmental approvals that are required for licensed products and for products that can be reimbursed by the government." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.63), content: proposed("achieve", NAME_PARSE, null, ["grounded"]) },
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

export const e3_3_3_11: Element = {
  id: "3.3.3.11", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 19645, name: "Conduct competitive pricing review (online, offline etc.)", definition: "Analyzing competitor pricing across relevant channels and markets to understand relative price positioning, identify pricing gaps or risks, and inform pricing strategy and adjustments." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to understand relative price positioning", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_3_3_12: Element = {
  id: "3.3.3.12", level: 4, parent: "3.3.3",
  apqc: { pcf_id: 11494, name: "Determine customer segment specific pricing", definition: "Defining pricing approaches and price levels for specific customer segments based on value propositions, market conditions, and strategic pricing objectives." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: proposed(["value propositions"], DEFINITION_CUE, 1, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
