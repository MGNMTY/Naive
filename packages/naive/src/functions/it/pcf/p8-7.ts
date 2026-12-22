// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E8, E8_1_7_1, E8_7_5_10 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { CapabilityTemplate } from "../../metamodel/head-nouns.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ItServicePerformanceComputation = owed("it-service-performance", "computation", "a computation with no module yet");
const SupportDemandComputation = owed("support-demand", "computation", "a computation with no module yet");
const ItServiceLevel = owed("it-service-level", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 20866, name: "Create and manage support services/solutions"
// APQC PCF 8.0, element 20866, definition: "Establishing and managing services for providing support to users of IT services and solutions. Define the plethora of services by which the organization assists users of computers, software products, or other information technology products. Suggested KPIs"
// Ours, printed from the slots below, name: "Build and run the capability for delivering IT services and supporting the people who use them"
// Ours, printed from the slots below, definition: "Build and run the capability for delivering IT services and supporting the people who use them, so that the business can do what delivering IT services and supporting the people who use them asks of it when it is needed. What it lets the business do is stated by the service record. How well it can do it today is stated by it service performance, which activity 8.1.7.1 computes and support demand, which activity 8.7.5.10 computes. How well it needs to is stated by the it service level record and the support policy record. It rests on the configuration item record, the connection record and the team plan record. What the shortfall costs is stated by the incident record. Who answers for it is stated by the service record. It starts when the intake of a new business is finished, the service catalog changes, the first service request is made, support load crosses a line, a service becomes active, infrastructure capacity crosses a line, the budget cycle starts, a period ends, a support case could have run long since the last run, a probe fails, a check fails, a job misses, a release is deployed, a device is bought, a connection is added, a person asks for help, an agent asks for help or a connection fails. It reads the process, it service level, goal, product, budget, support case, bug, supplier, team plan, continuity plan, postmortem, fixed asset, spend register, obligation, software release, support policy, permission, connection, service and people records. It is held to the decision rights record. The IT agent performs it. It writes the configuration item, service request and incident records. It records the IT delivery model, IT support model, operations plan and escalation decisions. It raises a supplier request, a change request, a budget request and a knowledge article request. It computes infrastructure capacity, support demand, operations health and license usage."
export const e8_7: Element = {
  id: "8.7", level: 2, parent: E8,
  pcf_id: 20866,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("build and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: Service, words: "delivering IT services and supporting the people who use them" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    level: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { computed: SupportDemandComputation, from: E8_7_5_10 }], TEMPLATE_DRAFT),
    needed: proposed([{ record: ItServiceLevel }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: ConfigurationItem }, { record: Connection }, { record: TeamPlan }], TEMPLATE_DRAFT),
    shortfall: proposed({ record: Incident }, TEMPLATE_DRAFT),
    owner: proposed({ record: Service }, TEMPLATE_DRAFT),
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
