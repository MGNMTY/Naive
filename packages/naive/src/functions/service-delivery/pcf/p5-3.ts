// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E5, E5_3_4 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { SystemTemplate } from "../../metamodel/head-nouns.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ServicePerformanceComputation = owed("service-performance", "computation", "a computation with no module yet");
const ServiceRun = owed("service-run", "record-type", "the function views name it; its schema is not built");
const ServiceSystem = owed("service-system", "record-type", "the function views name it; its schema is not built");
const RemedyRequest = owed("remedy", "request", "a request kind with no module yet", "remedy");

// APQC PCF 8.0, element 21634, name: "Manage and Operate Service Delivery System"
// APQC PCF 8.0, element 21634, definition: "Managing and operating the systems, resources, and processes used to deliver services to customers, including planning, startup, ongoing operations, and service assurance."
// Ours, printed from the slots below, name: "Manage the system for the delivery of services"
// Ours, printed from the slots below, definition: "Manage the system for the delivery of services, so that those who rely on the delivery of services can count on it to work, and know what happens when it does not. What it does for its users is stated by the service offer record. What it is made of is stated by the service system record. What it is connected to is stated by the service system record and the connection record. Who uses it is stated by the service run record. How well it is working is seen from the service run record and service performance, which process 5.3.4 computes. What happens when it fails is stated by the service run record and a remedy request that process 5.3.4 raises. Who answers for it is stated by the service system record. It starts when a service offer is first approved, the requirements of a service offer change, the service demand outgrows the capacity of a service system, a planned service system is complete, the first deliverable of a service engagement on a new offer is about to start, a scheduled run falls due under a live system and a sold service, a review window of a service level closes, a service run is missed or a support case names a delivered service. It reads the service demand, fixed asset, lease, supplier, budget, connection, service offer, sales order, relationship, service engagement, service level, support case and obligation records. It is held to the service level, function switch and decision rights records. The service delivery agent performs it. It writes the service system and service run records. It records the go live decision. It raises a system part request, a remedy request and a request to tell the customer. It computes service performance."
export const e5_3: Element = {
  id: "5.3", level: 2, parent: E5,
  pcf_id: 21634,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(SystemTemplate, { of: ServiceOffer, words: "the delivery of services" }, {
    does: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
    parts: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
    connects: proposed([{ record: ServiceSystem }, { record: Connection }], TEMPLATE_DRAFT),
    users: proposed({ record: ServiceRun }, TEMPLATE_DRAFT),
    state: proposed([{ record: ServiceRun }, { computed: ServicePerformanceComputation, from: E5_3_4 }], TEMPLATE_DRAFT),
    failure: proposed([{ record: ServiceRun }, { request: RemedyRequest, raised_by: E5_3_4 }], TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceSystem }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to deliver services to customers", DEFINITION_CUE, 0.97, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
