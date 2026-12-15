// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e1_2_8: Element = {
  id: "1.2.8", level: 3, parent: "1.2",
  apqc: { pcf_id: 19959, name: "Develop customer experience strategy", definition: "Defining a roadmap to meet customer expectations while considering how it will affect the business." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet customer expectations while considering how it will affect the business", DEFINITION_CUE, 0.73, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.3.3","kind":"control"},{"to":"3.5.2","kind":"control"},{"to":"3.5.8","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"6.2.2","kind":"control"},{"to":"8.1.6","kind":"control"},{"to":"5.4.3","kind":"control"},{"to":"3.5.6","kind":"control"},{"to":"3.5.7","kind":"control"},{"to":"5.3.2","kind":"control"},{"to":"6.2.1","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e1_2_8_1: Element = {
  id: "1.2.8.1", level: 4, parent: "1.2.8",
  apqc: { pcf_id: 19960, name: "Assess customer experience", definition: "Measuring customer feedback in regard to product and services effectiveness based on overall satisfaction. The data to be analyzed is collected through surveys, customer responses, and feedback based on the delivered products/services." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.88, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_1_1: Element = {
  id: "1.2.8.1.1", level: 5, parent: "1.2.8.1",
  apqc: { pcf_id: 19961, name: "Identify and review customer touchpoints", definition: "Creating methods to gauge customer experiences, expectations, and suggestions. Review both liked and disliked areas of product/services to be delivered. Evaluate touchpoints based on the nature of product/service in the market e.g., billboards, web sites, direct mail, service calls, etc." },
  verb: { generic: hole("not derived yet"), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to gauge customer experiences , expectations , and suggestions", DEFINITION_CUE, 0.88),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_2_8_1_2: Element = {
  id: "1.2.8.1.2", level: 5, parent: "1.2.8.1",
  apqc: { pcf_id: 19962, name: "Assess customer experience across touchpoints", definition: "Evaluating customer experiences, expectations, and suggestions in both liked and disliked areas of the product or services. Analyze all modes of communication, human and physical interactions, or customers’ experience during the relationship lifecycle with your organization. Evaluate the gaps/further development/alterations to the existing product/service to attain better customer response." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_1_3: Element = {
  id: "1.2.8.1.3", level: 5, parent: "1.2.8.1",
  apqc: { pcf_id: 19963, name: "Perform root cause analysis of problematic customer experiences", definition: "Analyzing the core reason for the customer experience/feedback/response about the product/service to take considerable action for better customer experience." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.49), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_2: Element = {
  id: "1.2.8.2", level: 4, parent: "1.2.8",
  apqc: { pcf_id: 19964, name: "Design customer experience", definition: "Creating a design of how customers interact with the business by analyzing data captured through various customer interaction and customer involvement. These will be captured through various channels such as customer satisfaction surveys, feedback forms, product reviews, targeted studies, observational studies, or voice of customer research." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_2_1: Element = {
  id: "1.2.8.2.1", level: 5, parent: "1.2.8.2",
  apqc: { pcf_id: 16612, name: "Define and manage personas", definition: "Identifying a set of characteristics that define the demographic and behavioral patterns of the customer. Further, use persona scoring to design your marketing strategies around personas, and measure and optimize your interactions with the contacts classified by a certain persona." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.45), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to design your marketing strategies around personas", DEFINITION_CUE, 0.77, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_2_8_2_2: Element = {
  id: "1.2.8.2.2", level: 5, parent: "1.2.8.2",
  apqc: { pcf_id: 19965, name: "Create customer journey maps", definition: "Creating a story of the customer's experience: from initial contact, through the process of engagement and into a long-term relationship. The goal is to teach organization about the customer." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to teach organization about the customer", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_2_8_2_3: Element = {
  id: "1.2.8.2.3", level: 5, parent: "1.2.8.2",
  apqc: { pcf_id: 19966, name: "Define single view of the customer for the organization", definition: "Defining parameters to show aggregated, consistent, and holistic representation of known data about customers. Define key parameters which enable the tracking of customers and communications across every channel." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.69), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_2_4: Element = {
  id: "1.2.8.2.4", level: 5, parent: "1.2.8.2",
  apqc: { pcf_id: 19967, name: "Define a vision for the customer experience", definition: "Establishing a direction and vision on how the organization behaves towards customers in a consistent, effective way. The key attributes for customer experience vision consists of emotional connection, commitments and expectations, compelling value proposition, and ease of understanding the organization's behavior." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_2_5: Element = {
  id: "1.2.8.2.5", level: 5, parent: "1.2.8.2",
  apqc: { pcf_id: 19968, name: "Validate with customers", definition: "Creating a process to validate the sales process and the assumptions that underpin the business model. Understand if the products/services have a repeatable, scalable business model around that product." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.6), content: proposed("validate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to validate the sales process and the assumptions that underpin the business model", DEFINITION_CUE, 0.98, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_2_8_2_6: Element = {
  id: "1.2.8.2.6", level: 5, parent: "1.2.8.2",
  apqc: { pcf_id: 19969, name: "Align experience with brand values and business strategies", definition: "Aligning and defining a relevant, differentiated, and credible value proposition for the brand. Align experience to ensure that the product and service quality is consistent with brand promise and business strategies." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.6), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"brand promise","source":"APQC definition"}], DEFINITION_CUE, 0.92, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e1_2_8_2_7: Element = {
  id: "1.2.8.2.7", level: 5, parent: "1.2.8.2",
  apqc: { pcf_id: 19970, name: "Develop content strategy", definition: "Planning, development, and management of content-written or in other media. Getting the right content to the right user at the right time through strategic planning of content creation, delivery, and governance." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_3: Element = {
  id: "1.2.8.3", level: 4, parent: "1.2.8",
  apqc: { pcf_id: 19971, name: "Design customer experience support structure", definition: "Creating a roadmap for customer experience support with an overall approach, process flow, and impact timeframe." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_3_1: Element = {
  id: "1.2.8.3.1", level: 5, parent: "1.2.8.3",
  apqc: { pcf_id: 19972, name: "Identify required capabilities", definition: "Determining the necessary skills and competencies required to efficiently collect customer experiences through the support structure." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.72, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_3_2: Element = {
  id: "1.2.8.3.2", level: 5, parent: "1.2.8.3",
  apqc: { pcf_id: 19973, name: "Identify impact on functional processes", definition: "Identifying the effect of customer experience through customer experience support structure on other functions of customer services related to customer." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.44), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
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

export const e1_2_8_4: Element = {
  id: "1.2.8.4", level: 4, parent: "1.2.8",
  apqc: { pcf_id: 19974, name: "Develop customer experience roadmap to develop and implement defined capabilities", definition: "Defining a standard guideline to create and execute the capacities of registering customer experiences in a timely manner. Create a common understanding of what behaviors are required to implement the strategy. Define what talent/skills your organization needs to reach customer experience goals." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to reach customer experience goals", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
