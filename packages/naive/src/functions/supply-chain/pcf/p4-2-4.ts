// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e4_2_4: Element = {
  id: "4.2.4", level: 3, parent: "4.2",
  apqc: { pcf_id: 10279, name: "Order materials and services", definition: "Creating and approving requisitions and distributing purchase orders accordingly. Hasten the procurement process to satisfy internal needs. Suggested KPI" },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("order", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.4.2","kind":"input"},{"to":"9.6.1","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"9.1.3","kind":"input"},{"to":"9.1.4","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"9.11.7","kind":"input"},{"to":"9.3.4","kind":"input"},{"to":"9.7.2","kind":"input"},{"to":"4.4.3","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e4_2_4_1: Element = {
  id: "4.2.4.1", level: 4, parent: "4.2.4",
  apqc: { pcf_id: 10292, name: "Process/Review requisitions", definition: "Handling operations related to processing/reviewing the requisitions. Establish and maintain procedures for the initiation, authorization, and processing of purchase requirements to procure products/services." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

export const e4_2_4_2: Element = {
  id: "4.2.4.2", level: 4, parent: "4.2.4",
  apqc: { pcf_id: 10293, name: "Approve requisitions", definition: "Approving requisitions for materials and services. Examine distributor-specific requests, and validate them individually." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("approve", NAME_PARSE, null, ["grounded"]) },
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

export const e4_2_4_3: Element = {
  id: "4.2.4.3", level: 4, parent: "4.2.4",
  apqc: { pcf_id: 10294, name: "Solicit supplier quotes", definition: "Requesting quotes from suppliers. Use a request for quotation (RFQ) to invite suppliers into a bidding process for specific products/services." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.65), content: proposed("solicit", NAME_PARSE, null, ["grounded"]) },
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

export const e4_2_4_4: Element = {
  id: "4.2.4.4", level: 4, parent: "4.2.4",
  apqc: { pcf_id: 10295, name: "Create/Distribute purchase orders", definition: "Creating and placing the orders for purchasing materials and services from suppliers. Analyze vendor quotes. Choose the most cost-effective vendors. Create vendor-specific orders. Distribute them in order to initiate the purchasing process." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("create", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("initiate the purchasing process", DEFINITION_CUE, 0.91, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_2_4_5: Element = {
  id: "4.2.4.5", level: 4, parent: "4.2.4",
  apqc: { pcf_id: 10296, name: "Expedite orders and satisfy inquiries", definition: "Accelerating the purchase orders in order to fulfill the internal needs (for raw materials) depicted through inquiries." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.67), content: proposed("expedite", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["inquiries"], DEFINITION_CUE, 0.73, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("fulfill the internal needs ( for raw materials ) depicted through inquiries", DEFINITION_CUE, 0.97),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_2_4_6: Element = {
  id: "4.2.4.6", level: 4, parent: "4.2.4",
  apqc: { pcf_id: 10297, name: "Reconcile purchase orders", definition: "Verify that purchase orders are filled as expected: verify that items and quantities are delivered as expected, based on purchase order details and goods receipts." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("reconcile", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: proposed(["purchase order details"], DEFINITION_CUE, 0.89, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e4_2_4_7: Element = {
  id: "4.2.4.7", level: 4, parent: "4.2.4",
  apqc: { pcf_id: 10298, name: "Research/Resolve order exceptions", definition: "Identifying and resolving any exceptions. Address the internal needs/inquiries for materials that cannot be procured immediately. Research inquiries that require the need of exceptional materials." },
  verb: { generic: hole("not derived yet"), content: proposed("research", NAME_PARSE, null, ["grounded"]) },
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
