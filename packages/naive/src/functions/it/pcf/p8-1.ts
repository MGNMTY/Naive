// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8, E8_1_1_2, E8_1_7_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { RelationshipTemplate } from "../../metamodel/head-nouns.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { ServiceRequest } from "../../../records/types/service-request.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItCustomerCapabilityComputation = owed("it-customer-capability", "computation", "a computation with no module yet");
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const RelationshipMechanismDecision = owed("relationship-mechanism", "decision", "a decision kind with no module yet", "relationship mechanism");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20608, name: "Develop and manage IT customer relationships"
// APQC PCF 8.0, element 20608, definition: "Creating and administering relationships with IT customers. Understanding customer needs including high-level business requirements for IT transformation. Plan for and communicate IT services along with establishing IT service levels, providing transformation guidance, and performance analysis that foster IT customer relationships."
// Ours, printed from the slots below, name: "Build the relationship with everyone who depends on IT"
// Ours, printed from the slots below, definition: "Build the relationship with everyone who depends on IT, so that everyone who depends on IT and the business both keep getting what they stay for. The other side is stated by the service record and the people record. What the business gets from it is stated by the goal record. What the business owes them is stated by the it service level record. Who speaks to them, and how often, is stated by the relationship mechanism decision. What has passed between them is stated by the service request record and the incident record. How it stands now is seen from it service performance, which activity 8.1.7.1 computes and it customer capability, which activity 8.1.1.2 computes. It starts when the intake of a new business is finished, a person joins, a person leaves, an agent role joins, an agent role leaves, a goal changes, a product changes, the venture phase moves, the IT service catalog changes, an IT service level changes, a requirement is raised, an opportunity is raised, a service becomes active, an IT service level review falls due, a function's goals change, the review of the relationship between IT and its customers falls due, a period ends or an IT service level is breached. It reads the people, permission, product, product capability, connection, configuration item, requirement, budget, project, obligation, supplier, team plan, goal, incident, service request, support case, bug and spend register records. It is held to the venture phase, publication policy and decision rights records. The IT agent performs it. It writes the it service level and service records. It records the IT vision, IT business case, relationship mechanism and breach action decisions. It raises a request to communicate IT services, a contract request and a requirement request. It computes it customer capability, it landscape, it demand forecast and it service performance. It compiles IT service catalog, transformation roadmap and IT performance report."
export const e8_1: Element = {
  id: "8.1", level: 2, parent: E8,
  pcf_id: 20608,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RelationshipTemplate, { of: Service, words: "everyone who depends on IT" }, {
    party: proposed([{ record: Service }, { record: People }], TEMPLATE_DRAFT),
    gives: proposed({ record: Goal }, TEMPLATE_DRAFT),
    owed: proposed({ record: ItServiceLevel }, TEMPLATE_DRAFT),
    contact: proposed({ decision: RelationshipMechanismDecision }, TEMPLATE_DRAFT),
    history: proposed([{ record: ServiceRequest }, { record: Incident }], TEMPLATE_DRAFT),
    health: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { computed: ItCustomerCapabilityComputation, from: E8_1_1_2 }], TEMPLATE_DRAFT),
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
