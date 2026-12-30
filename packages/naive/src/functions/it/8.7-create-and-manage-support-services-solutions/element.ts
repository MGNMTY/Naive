import { E8, E8_1_7_1, E8_7_5_10 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { CapabilityTemplate } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { ItServicePerformanceComputation, SupportDemandComputation } from "../../shared/owed.ts";
import { ConfigurationItem } from "../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Incident } from "../../../records/types/incident.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { Service } from "../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20866, name: "Create and manage support services/solutions"
// APQC PCF 8.0, element 20866, definition: "Establishing and managing services for providing support to users of IT services and solutions. Define the plethora of services by which the organization assists users of computers, software products, or other information technology products. Suggested KPIs"
// Ours, printed from the slots below, name: "Build and run the capability for delivering IT services and supporting the people who use them"
// Ours, printed from the slots below, definition: "Build and run the capability for delivering IT services and supporting the people who use them, so that the business can do what delivering IT services and supporting the people who use them asks of it when it is needed. What it lets the business do is stated by the service record. How well it can do it today is stated by it service performance, which activity 8.1.7.1 computes and support demand, which activity 8.7.5.10 computes. How well it needs to is stated by the service level record and the support policy record. It rests on the configuration item record, the connection record and the team plan record. What the shortfall costs is stated by the incident record. Who answers for it is stated by the service record. It starts when the intake of a new business is finished, the service catalog changes, the first service request is made, support load crosses a line, a service becomes active, infrastructure capacity crosses a line, the budget cycle starts, a period ends, a support case could have run long since the last run, a probe fails, a check fails, a job misses, a release is deployed, a device is bought, a connection is added, a person asks for help, an agent asks for help or a connection fails. It reads the decision rights, process, service level, goal, product, budget, support case, bug, supplier, team plan, skill, continuity plan, postmortem, policy, fixed asset, spend register, obligation, software release, support policy, permission, connection and people records. It is held to the decision rights record. The IT agent performs it. It writes the requirement, change request, forecast, training plan, it customer need, shift schedule, service, metric, metric reading, job run, decision record, it calendar entry, artifact, security alert, request, ranking, configuration item, service request, incident, user account and system test records. It records the IT delivery model, IT support model, operations plan and escalation decisions. It raises a supplier request, a change request, a budget request and a knowledge article request. It computes infrastructure capacity, support demand, operations health and license usage."
export const e8_7: Element = {
  id: "8.7", level: 2, parent: E8,
  pcf_id: 20866,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.61), content: proposed("build and run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: Service, words: "delivering IT services and supporting the people who use them" }, {
    does: proposed({ record: Service }, TEMPLATE_DRAFT),
    level: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { computed: SupportDemandComputation, from: E8_7_5_10 }], TEMPLATE_DRAFT),
    needed: proposed([{ record: ServiceLevel }, { record: SupportPolicy }], TEMPLATE_DRAFT),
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
