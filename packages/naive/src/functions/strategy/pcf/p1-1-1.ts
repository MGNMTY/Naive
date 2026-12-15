// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_1_1: Element = {
  id: "1.1.1", level: 3, parent: "1.1",
  apqc: { pcf_id: 10017, name: "Assess the external environment", definition: "Assessing all forces, entities, and systems that are external to an organization but can affect its operation. Analyze far-reaching currents in the macroeconomic situation, assess the competition, evaluate technological changes, and identify societal as well as ecological issues of concern. Create a big-picture understanding of externalities, with sufficient depth across individual aspects." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.46), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"1.1.4","kind":"input"},{"to":"1.2.2","kind":"input"},{"to":"1.2.3","kind":"input"},{"to":"1.2.6","kind":"input"},{"to":"1.2.7","kind":"input"},{"to":"1.3.1","kind":"input"},{"to":"1.3.3","kind":"input"},{"to":"1.3.7","kind":"input"},{"to":"1.4.1","kind":"input"},{"to":"1.4.2","kind":"input"},{"to":"2.1.1","kind":"input"},{"to":"2.2.2","kind":"input"},{"to":"3.1.2","kind":"input"},{"to":"3.2.6","kind":"input"},{"to":"3.3.1","kind":"input"}], PAIRWISE_ARROWS, 1),
};

export const e1_1_1_1: Element = {
  id: "1.1.1.1", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 19945, name: "Identify competitors", definition: "Identifying your competitors, their service and/or product. Evaluating competitors’ strategies to determine their strengths and weaknesses relative to those of your own product or service." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.51), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to determine their strengths and weaknesses relative to those of your own product or service", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_1_1_2: Element = {
  id: "1.1.1.2", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 10021, name: "Analyze and evaluate competition", definition: "Assessing the competitive forces in the marketplace that could potentially affect the organization. Analyze various aspects of business competition including competing firms. Aggregate competitive intelligence, create benchmarks to juxtapose processes and performance metrics, and inject crucial information about the competition into management models to synthesize insights." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.53), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to synthesize insights", DEFINITION_CUE, 0.9, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_1_1_3: Element = {
  id: "1.1.1.3", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 21421, name: "Identify potential product or service alternatives", definition: "Examining if there are other existing products or services in the marketplace, and building the business case to make a go/no go decision based upon substitutions." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_1_4: Element = {
  id: "1.1.1.4", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 10022, name: "Identify economic trends", definition: "Determining large-scale macroeconomic shifts and trends, with medium to long- term relevance for the organization. Vet the immediate and the larger economic ecosystem to identify broad-based movements that affect the organization. In the immediate vicinity, for example, examine the stock price of key vendors/suppliers in the organizational value-chain. In the larger economic ecosystem, analyze according to geographical distribution where factors such as interest rates, taxation structures, oil prices, and unemployment rates are explored." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify broad - based movements that affect the organization", DEFINITION_CUE, 0.98),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_1_1_5: Element = {
  id: "1.1.1.5", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 10023, name: "Identify political and regulatory factors", definition: "Identifying areas of concern pertaining to public policy and regulation, established by sovereign or multinational authorities. Examine various regions and geopolitical formations to identify those political and regulatory issues- present or developing-that can potentially affect the organization. Plan for an iterative process, partitioned across regional and geopolitical entities that have a direct bearing on the organization's activities. Assess changes in environmental compliance, product standards, trade barriers, etc." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_1_6: Element = {
  id: "1.1.1.6", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 10027, name: "Identify environmental factors", definition: "Identifying changes in ecological ecosystems that can be directly or indirectly detrimental to the organization. Analyze ecological factors within the immediate ecosystem for near to middle-term impact. Analyze the ecology, at large, to get a sense of long-term shifts and concerns. Gather analyses from research publications. Speak to subject matter experts. Engage with advocacy groups, lawyers, journalists, and the active populations." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.69), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["research publications"], DEFINITION_CUE, 0.88, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get a sense of long - term shifts and concerns", DEFINITION_CUE, 0.97),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_1_1_7: Element = {
  id: "1.1.1.7", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 10026, name: "Identify social and cultural changes", definition: "Distinguishing changes in societal makeup, as well as the cultural composite. Isolate shifts in the societal composition and distribution, as well as the value systems and attributes that bind the organization together. Analyze well- regarded publications--and gather the perspective of public intellectuals and opinion leaders--on relevant issues." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_1_8: Element = {
  id: "1.1.1.8", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 10024, name: "Assess new technologies", definition: "Assessing developments in technologies presently being used by the business, new technologies that have a potential for the business, and any disruptive innovations. This is inclusive of all forms of new and evolving technology such as artificial intelligence (AI). Conduct a survey of advancement in technologies that are already deployed with inputs from the personnel closely working with them, tracking utility and feasibility for deployment. Arrange for mid- to senior-level management personnel who explore contingent uses to assess new and disruptive technologies. Follow up with desk research, involving physical scoping and viability assessment." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_1_9: Element = {
  id: "1.1.1.9", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 10025, name: "Analyze demographics", definition: "Analyzing statistical data relating to the size, distribution, and composition of relevant populations, as well as their characteristics. Perform quantitative analysis over raw data-sets gathered from well-founded sources such as government census or large, private databases. Consider employing primary research in collecting required statistics. Use comprehensive studies (reports, briefs, and articles) to assist with the analysis, in place of raw data." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.44), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e1_1_1_10: Element = {
  id: "1.1.1.10", level: 4, parent: "1.1.1",
  apqc: { pcf_id: 16790, name: "Evaluate intellectual property", definition: "Establishing measures and procedures for identifying various intellectual property threats and concerns." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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
