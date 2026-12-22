// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E5 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProjectTemplate } from "../../metamodel/head-nouns.ts";
import { ServiceEngagement } from "../../../records/types/service-engagement.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CustomerContract = owed("customer-contract", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20058, name: "Deliver service to customer"
// APQC PCF 8.0, element 20058, definition: "Rendering service to the customer by initiating, executing, and completing tasks associated with service delivery."
// Ours, printed from the slots below, name: "Carry out the project for each customer's agreed service"
// Ours, printed from the slots below, definition: "Carry out the project for each customer's agreed service, so that each customer's agreed service is finished once, on time, for what was agreed. What it makes is stated by the service engagement record. What is in it and out of it is stated by the service engagement record and the customer contract record. When it starts and ends is stated by the service engagement record. The money and hours it may use are stated by the service engagement record. Who works on it is stated by the service engagement record. What could stop it is stated by nothing, because no record says what could stop one customer's service. The result is accepted only by the service engagement record. It starts when a customer agreement is signed, a sales order for a service offer is recorded, a deliverable of an active service engagement is due to start, a change to a service engagement is raised, every deliverable of a service engagement is accepted or a person cancels a service engagement. It reads the sales order, service level, service system, people, obligation, relationship, service offer, engagement margin, invoice, purchase order and customer contract records. It is held to the function switch and decision rights records. The service delivery agent performs it. It writes the service engagement record. It records the proceed with change decision. It raises a request to buy solution part, a request to bill final amount, a request to harvest knowledge, a request to close subcontract orders and a request to update customer. It compiles engagement close report."
export const e5_4: Element = {
  id: "5.4", level: 2, parent: E5,
  pcf_id: 20058,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: ServiceEngagement, words: "each customer's agreed service" }, {
    result: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    scope: proposed([{ record: ServiceEngagement }, { record: CustomerContract }], TEMPLATE_DRAFT),
    dates: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    cost: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    people: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
    risks: proposed({ none: "no record says what could stop one customer's service" }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: ServiceEngagement }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
