// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E5, E5_1_1_2, E5_1_2_3, E5_3_4 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { Governance, StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { ServiceLevel } from "../../../records/types/service-level.record.ts";
import { ServiceOffer } from "../../../records/types/service-offer.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EngagementMarginComputation = owed("engagement-margin", "computation", "a computation with no module yet");
const ResourceAvailabilityComputation = owed("resource-availability", "computation", "a computation with no module yet");
const ServicePerformanceComputation = owed("service-performance", "computation", "a computation with no module yet");
const DeliveryDirectionDecision = owed("delivery-direction", "decision", "a decision kind with no module yet", "delivery direction");
const DeliveryGovernanceDecision = owed("delivery-governance", "decision", "a decision kind with no module yet", "delivery governance");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");
const RemedyRequest = owed("remedy", "request", "a request kind with no module yet", "remedy");

// APQC PCF 8.0, element 20026, name: "Establish service delivery governance and strategies"
// APQC PCF 8.0, element 20026, definition: "Creating rules and regulations for service delivery to the customer. Establish a system to manage performance, delivery, and direction of service delivery. Engage with the customer for satisfaction feedback. Define goals, policies, processes, and workplace layout and infrastructure as a part of the service delivery strategy."
// Ours, printed from the slots below, name: "Establish the governance of the services offered and what customers are promised about them"
// Ours, printed from the slots below, definition: "Establish the governance of the services offered and what customers are promised about them, so that decisions about the services offered and what customers are promised about them are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the delivery governance decision and the delivery direction decision. Who holds each decision is stated by the decision rights record. Each decision is held to the service level record and the policy record. Whether the rules are kept is seen from service performance, which process 5.3.4 computes. A broken rule is answered by a remedy request that process 5.3.4 raises. The governance itself changes only by the delivery governance decision. Its other object is the strategy for which services to offer and how to deliver them, so that the separate choices about which services to offer and how to deliver them pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by resource availability, which activity 5.1.2.3 computes and the service offer record. The approach chosen is stated by the service offer record. What it chooses not to do is stated by the delivery direction decision. Why it should work is stated by the stakeholder profile record and the customer experience strategy record. Whether it works is seen from service performance, which process 5.3.4 computes and engagement margin, which activity 5.1.1.2 computes. It is settled, and changed, only by the decision rights record. It starts when a service offer is first approved, a governance review falls due, shortfalls form a pattern, the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the service engagement, spend register, timesheet, survey, goal, stakeholder profile, customer experience strategy, product, supplier, people, team plan and service performance records. It is held to the function switch, decision rights, values and mission records. The delivery lead performs it. It writes the service offer, service level and policy records. It raises a list price request. It computes engagement margin and resource availability. It compiles service catalogue."
export const e5_1: Element = {
  id: "5.1", level: 2, parent: E5,
  pcf_id: 20026,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("establish", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: ServiceOffer, words: "the services offered and what customers are promised about them" }, {
    decisions: proposed([{ decision: DeliveryGovernanceDecision }, { decision: DeliveryDirectionDecision }], TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: ServiceLevel }, { record: Policy }], TEMPLATE_DRAFT),
    watching: proposed({ computed: ServicePerformanceComputation, from: E5_3_4 }, TEMPLATE_DRAFT),
    remedy: proposed({ request: RemedyRequest, raised_by: E5_3_4 }, TEMPLATE_DRAFT),
    amendment: proposed({ decision: DeliveryGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(StrategyTemplate, { of: ServiceOffer, words: "which services to offer and how to deliver them" }, {
      end: proposed({ record: Goal }, TEMPLATE_DRAFT),
      obstacle: proposed([{ computed: ResourceAvailabilityComputation, from: E5_1_2_3 }, { record: ServiceOffer }], TEMPLATE_DRAFT),
      approach: proposed({ record: ServiceOffer }, TEMPLATE_DRAFT),
      gives_up: proposed({ decision: DeliveryDirectionDecision }, TEMPLATE_DRAFT),
      grounds: proposed([{ record: StakeholderProfile }, { record: CustomerExperienceStrategy }], TEMPLATE_DRAFT),
      progress: proposed([{ computed: ServicePerformanceComputation, from: E5_3_4 }, { computed: EngagementMarginComputation, from: E5_1_1_2 }], TEMPLATE_DRAFT),
      settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to manage performance , delivery , and direction of service delivery", DEFINITION_CUE, 0.73),
  arrows: derived(readersOfWhatItWrites),
};
