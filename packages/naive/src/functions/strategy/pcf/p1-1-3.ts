// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_1_3: Element = {
  id: "1.1.3", level: 3, parent: "1.1",
  apqc: { pcf_id: 10019, name: "Assess the internal environment", definition: "Undertaking a review of the organization's in-house skills and resources in order to create a big-picture understanding of internal capacities. Assess the organization's capabilities in order to advance the advantageous and weed out the detrimental aspects. Identify synergic associations within the backdrop of the forces and players active in the market, and take into account all externalities." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.65), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("advance the advantageous", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.1.5","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"1.2.5","kind":"input"},{"to":"1.2.6","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"7.1.1","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"3.3.8","kind":"input"},{"to":"5.2.2","kind":"input"},{"to":"8.2.4","kind":"input"},{"to":"11.4.1","kind":"input"},{"to":"13.4.1","kind":"input"},{"to":"13.5.1","kind":"input"}], PAIRWISE_ARROWS, 0.99),
};

export const e1_1_3_1: Element = {
  id: "1.1.3.1", level: 4, parent: "1.1.3",
  apqc: { pcf_id: 10030, name: "Analyze organizational characteristics", definition: "Identifying and examining key attributes that differentiate the organization in the market and those that underscore the core of its operations. Consider how the organization functions. Reflect over tangible and intangible aspects in order to spot critical correlations and the interplay between these attributes. Have senior executives conduct the analysis, with input from management and operational personnel." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.61), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_3_2: Element = {
  id: "1.1.3.2", level: 4, parent: "1.1.3",
  apqc: { pcf_id: 19948, name: "Analyze internal operations", definition: "Identify key elements of operations and measure effectiveness of these elements within internal operations." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_3_3: Element = {
  id: "1.1.3.3", level: 4, parent: "1.1.3",
  apqc: { pcf_id: 10031, name: "Create baselines for current processes", definition: "Establishing baselines that provide standards for assessing performance levels and allow for a relational benchmarking of current processes. Undertake a survey of archival performance records, conducted in conjunction by the management and the operations personnel. Take into account the organization's internal objectives, particularly for process improvement and enhancement. Understand industry best practices." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_3_4: Element = {
  id: "1.1.3.4", level: 4, parent: "1.1.3",
  apqc: { pcf_id: 10032, name: "Analyze systems and technology", definition: "Analyzing the capabilities of technology and process automation systems deployed within the organization in order to direct future associated processes. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct a broad-based survey to examine various aspects associated with such systems and technologies, with the objective of identifying key facets that are of interest. Investigate the intended purpose, purpose served, utility, longevity, remaining service-life, repair or service requirements, etc." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("direct future associated processes", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_1_3_5: Element = {
  id: "1.1.3.5", level: 4, parent: "1.1.3",
  apqc: { pcf_id: 10033, name: "Analyze financial health", definition: "Appraising the financial state of the organization so that management can create resource allocation strategies. Scrutinize the organization's financials--including balance sheets, statements of income, cash-flows, equity holdings, and liquidity-- with the objective of understanding the organization's financial health and capacities. (This analysis directly feeds into Conduct organizational restructuring opportunities [16792] and Define a business concept and long-term vision [17040].)" },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_3_6: Element = {
  id: "1.1.3.6", level: 4, parent: "1.1.3",
  apqc: { pcf_id: 10034, name: "Identify core competencies", definition: "Determining a strategically significant aggregate of competence and capacities that differentiates the organization in the market. Identify distinguishing attributes including unique skills and resources and its brand and services in the marketplace. Have senior executives and management personnel assess competencies in order to further develop these capabilities into distinct commercial value propositions." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.47), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("further develop these capabilities into distinct commercial value propositions", DEFINITION_CUE, 0.92, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
