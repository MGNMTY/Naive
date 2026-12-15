// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e9_2_2: Element = {
  id: "9.2.2", level: 3, parent: "9.2",
  apqc: { pcf_id: 10743, name: "Invoice customer", definition: "Preparing detailed reports of customer purchases. Prepare a commercial document between the seller and customer with details about transaction. Detail the quantity purchased, price of products/services, date, parties involved, unique invoice number, and tax information." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("invoice", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"9.2.3","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"9.2.4","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"11.2.2","kind":"input"},{"to":"13.6.6","kind":"input"},{"to":"9.9.1","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"3.1.1","kind":"input"},{"to":"3.3.5","kind":"input"},{"to":"13.7.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e9_2_2_1: Element = {
  id: "9.2.2.1", level: 4, parent: "9.2.2",
  apqc: { pcf_id: 10794, name: "Maintain customer/product master files", definition: "Creating and updating a record of customers and the products being purchased by them in a database. This process element requires the organization to maintain a database of customers and their purchases. Such a master-file can be used to ensure customer touch point, enhance customer satisfaction, explore cross selling opportunities, and identify future trends. This database will include several particulars about the personal details of the organization's customers and a tracking of the products being sold." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("maintain", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_2_2: Element = {
  id: "9.2.2.2", level: 4, parent: "9.2.2",
  apqc: { pcf_id: 10795, name: "Generate customer billing data", definition: "Preparing detailed reports about products purchased by customers. Record and generate a detail account of transactions made by customers fat a particular time and location. Include all details about products such as price, quantity, and name." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("generate", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_2_3: Element = {
  id: "9.2.2.3", level: 4, parent: "9.2.2",
  apqc: { pcf_id: 10796, name: "Transmit billing data to customers", definition: "Providing information to customers about purchases made by them. Communicate the details of purchases. Provide customers with a copy of details for their reference." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.47), content: proposed("transmit", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_2_4: Element = {
  id: "9.2.2.4", level: 4, parent: "9.2.2",
  apqc: { pcf_id: 10797, name: "Post receivable entries", definition: "Registering transactions and their scheduled payments." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("post", NAME_PARSE, null, ["grounded"]) },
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

export const e9_2_2_5: Element = {
  id: "9.2.2.5", level: 4, parent: "9.2.2",
  apqc: { pcf_id: 10798, name: "Resolve customer billing inquiries", definition: "Checking and solving billing queries raised by customers." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.85, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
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
