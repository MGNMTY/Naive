// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_2_1: Element = {
  id: "9.2.1", level: 3, parent: "9.2",
  apqc: { pcf_id: 10742, name: "Process customer credit", definition: "Evaluating and processing requests for advances. Evaluate credit requests by customers requiring loans to buy products/services." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.8.5","kind":"input"},{"to":"13.8.6","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_2_1_1: Element = {
  id: "9.2.1.1", level: 4, parent: "9.2.1",
  apqc: { pcf_id: 10789, name: "Establish credit policies", definition: "Creating guidelines for providing advances. Set up credit standards, credit terms, and collection policies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_1_2: Element = {
  id: "9.2.1.2", level: 4, parent: "9.2.1",
  apqc: { pcf_id: 10790, name: "Analyze/Approve new account applications", definition: "Checking and accepting new requests based on eligibility criteria. Analyze the status of applicants and requirements to be met for a new account." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"eligibility criteria","source":"APQC definition"},{"ref":"to be met for a new account","source":"APQC definition"}], DEFINITION_CUE, 0.79, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_2_1_3: Element = {
  id: "9.2.1.3", level: 4, parent: "9.2.1",
  apqc: { pcf_id: 14187, name: "Analyze credit scoring history", definition: "Reviewing past credit scores to determine the if a line of credit will be extended to potential customers. This could also include extending additional credit to existing accounts." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_1_4: Element = {
  id: "9.2.1.4", level: 4, parent: "9.2.1",
  apqc: { pcf_id: 14188, name: "Forecast credit scoring requirement", definition: "Planning credit score requirements based on established credit policies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("forecast", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_1_5: Element = {
  id: "9.2.1.5", level: 4, parent: "9.2.1",
  apqc: { pcf_id: 10791, name: "Review existing accounts", definition: "Evaluating existing account holders and their past performance. Regularly review existing accounts to get the required information about the status at present." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.64), content: proposed("review", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to get the required information about the status at present", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e9_2_1_6: Element = {
  id: "9.2.1.6", level: 4, parent: "9.2.1",
  apqc: { pcf_id: 10792, name: "Produce credit/collection reports", definition: "Preparing account payable reports about payments to be made according to accounting rules and principles, and providing the reports to management." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("produce", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_1_7: Element = {
  id: "9.2.1.7", level: 4, parent: "9.2.1",
  apqc: { pcf_id: 10793, name: "Reinstate or suspend accounts based on credit policies", definition: "Closing or restarting accounts according to changes made in credit policies." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("reinstate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"credit policies","source":"APQC definition"}], DEFINITION_CUE, 1, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
