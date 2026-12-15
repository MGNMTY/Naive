// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_3_1: Element = {
  id: "9.3.1", level: 3, parent: "9.3",
  apqc: { pcf_id: 10747, name: "Manage financial policies and procedures", definition: "Creating procedures to perform general accounting and reporting. Follow the rules and regulations made for a particular process in the business. Publish accounting policies." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.3.3","kind":"control"},{"to":"9.4.2","kind":"control"},{"to":"9.6.1","kind":"control"},{"to":"9.6.2","kind":"control"},{"to":"9.7.2","kind":"control"},{"to":"9.10.2","kind":"control"},{"to":"7.5.4","kind":"control"},{"to":"9.2.3","kind":"control"},{"to":"9.2.4","kind":"control"},{"to":"9.3.2","kind":"control"},{"to":"9.3.4","kind":"control"},{"to":"10.2.1","kind":"control"},{"to":"10.4.3","kind":"control"},{"to":"3.5.6","kind":"control"},{"to":"4.2.4","kind":"control"}], PAIRWISE_ARROWS, 0.98),
};

export const e9_3_1_1: Element = {
  id: "9.3.1.1", level: 4, parent: "9.3.1",
  apqc: { pcf_id: 10815, name: "Negotiate service-level agreements", definition: "Agreeing upon terms and conditions. Negotiate an agreement between two or more parties, the customer and service providers. Specify scope, quality, and responsibilities." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("negotiate", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_1_2: Element = {
  id: "9.3.1.2", level: 4, parent: "9.3.1",
  apqc: { pcf_id: 10816, name: "Establish accounting policies", definition: "Establishing policies and procedures to prepare financial statements, including methods, measurement systems, and procedures for providing disclosures." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_1_3: Element = {
  id: "9.3.1.3", level: 4, parent: "9.3.1",
  apqc: { pcf_id: 20604, name: "Publish accounting policies", definition: "Creating a written copy of agreed-upon procedures for preparing financial statements, and making them available to the public." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_1_4: Element = {
  id: "9.3.1.4", level: 4, parent: "9.3.1",
  apqc: { pcf_id: 10817, name: "Set and enforce approval limits", definition: "Implementing parameters for accounting. Apply set conditions for any approval process." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("set", NAME_PARSE, null, ["grounded"]) },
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

export const e9_3_1_5: Element = {
  id: "9.3.1.5", level: 4, parent: "9.3.1",
  apqc: { pcf_id: 10818, name: "Establish common financial systems", definition: "Establishing processes and procedures to exercise financial control and accountability. Record, verify, and report transactions that affect revenues, expenditures, assets, and liabilities." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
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
