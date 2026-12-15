// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e3_5_4: Element = {
  id: "3.5.4", level: 3, parent: "3.5",
  apqc: { pcf_id: 10185, name: "Manage sales orders", definition: "Taking, receiving, processing, and acknowledging new customer orders or amendments to outstanding customer orders. Monitoring status from order receipt to customer delivery/customer invoicing." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.76, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"4.3.2","kind":"input"},{"to":"4.4.3","kind":"input"},{"to":"4.4.4","kind":"input"},{"to":"4.1.4","kind":"input"},{"to":"4.3.1","kind":"input"},{"to":"5.4.2","kind":"input"},{"to":"5.4.3","kind":"input"},{"to":"9.1.5","kind":"input"},{"to":"9.2.3","kind":"input"},{"to":"9.2.4","kind":"input"},{"to":"9.3.2","kind":"input"},{"to":"13.7.3","kind":"input"},{"to":"13.8.5","kind":"input"},{"to":"13.8.6","kind":"input"},{"to":"3.3.5","kind":"input"}], PAIRWISE_ARROWS, 0.98),
};

export const e3_5_4_1: Element = {
  id: "3.5.4.1", level: 4, parent: "3.5.4",
  apqc: { pcf_id: 10194, name: "Accept and validate sales orders", definition: "Receiving and confirming orders from customers. Verify that no extra expenses have to be disbursed on part of the organization for labor or inventory when processing the order." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("accept", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed(["customers"], DEFINITION_CUE, 0.75, ["grounded"]),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_5_4_2: Element = {
  id: "3.5.4.2", level: 4, parent: "3.5.4",
  apqc: { pcf_id: 10195, name: "Collect and maintain account information", definition: "Collecting and maintaining all account information. Collect information about the purchase, servicing, return, and/or commitment of any products/services on part of the organization to its customers. Bring together information from various organizational divisions, and update periodically." },
  verb: { generic: hole("not derived yet"), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_1: Element = {
  id: "3.5.4.2.1", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10201, name: "Administer key account details", definition: "Managing essential information of customer accounts." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("administer", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_2: Element = {
  id: "3.5.4.2.2", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10202, name: "Retrieve full customer details", definition: "Obtaining detailed information about customers." },
  verb: { generic: hole("not derived yet"), content: proposed("retrieve", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_3: Element = {
  id: "3.5.4.2.3", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10203, name: "Modify involved party details", definition: "Altering information about involved parties." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_4: Element = {
  id: "3.5.4.2.4", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10204, name: "Record address details", definition: "Documenting address information." },
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_5: Element = {
  id: "3.5.4.2.5", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10205, name: "Record contact details", definition: "Documenting contact information." },
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_6: Element = {
  id: "3.5.4.2.6", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10206, name: "Record key customer communication profile details", definition: "Providing information about important business rules regarding communicating with customers." },
  verb: { generic: hole("not derived yet"), content: proposed("record", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_7: Element = {
  id: "3.5.4.2.7", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10207, name: "Review involved party information", definition: "Revising information about involved parties." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_2_8: Element = {
  id: "3.5.4.2.8", level: 5, parent: "3.5.4.2",
  apqc: { pcf_id: 10208, name: "Terminate involved party information", definition: "Dismissing information about involved parties." },
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("involve", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_3: Element = {
  id: "3.5.4.3", level: 4, parent: "3.5.4",
  apqc: { pcf_id: 10196, name: "Determine availability", definition: "Ascertaining the volume or scale of products/services to provide to customers to fulfill sales orders. Check the finished products stored in warehouses, the production capacity, and (in the case of services) the processing speed, as well as work force availability." },
  verb: { generic: hole("not derived yet"), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to fulfill sales orders", DEFINITION_CUE, 0.99, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_5_4_4: Element = {
  id: "3.5.4.4", level: 4, parent: "3.5.4",
  apqc: { pcf_id: 10197, name: "Determine fulfillment process", definition: "Devising a blueprint for order fulfillment. Create a schematic flow encompassing all activities to deliver orders to the customers. Outline a procedure for satisfying these orders by answering questions about what needs to happen in sequence to realize an order." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["decision"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to deliver orders to the customers", DEFINITION_CUE, 0.91, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e3_5_4_5: Element = {
  id: "3.5.4.5", level: 4, parent: "3.5.4",
  apqc: { pcf_id: 10199, name: "Process back orders and updates", definition: "Processing any unfulfilled orders and updating the status of any orders that have been accepted and are being attended to. Deliver on any purchase orders that remain unserviced due to temporary unavailability of the product/service. Manage any updates to the sales orders. Revise their status in the order system." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("process", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_6: Element = {
  id: "3.5.4.6", level: 4, parent: "3.5.4",
  apqc: { pcf_id: 10200, name: "Handle sales order inquiries including post-order fulfillment transactions", definition: "Attending to any queries received from the customers, even after a sales order has been serviced. Deploy ad hoc personnel for managing these enquiries." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("handle", NAME_PARSE, null, ["grounded"]) },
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

export const e3_5_4_7: Element = {
  id: "3.5.4.7", level: 4, parent: "3.5.4",
  apqc: { pcf_id: 11518, name: "Provide product tracking", definition: "Providing visibility into the status and progress of products associated with customer orders to support order fulfillment, customer communication, and issue resolution." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.68), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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
