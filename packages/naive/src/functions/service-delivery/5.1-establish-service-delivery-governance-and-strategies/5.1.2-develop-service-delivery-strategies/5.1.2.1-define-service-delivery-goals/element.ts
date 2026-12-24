import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E5_1_2 } from "../../../handles.ts";
import { CustomerExperienceStrategy, ServiceDeliveryAgent, StakeholderProfile } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Mission } from "../../../../../records/types/mission.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 20033, name: "Define service delivery goals"
// APQC PCF 8.0, element 20033, definition: "Aligning organization practices to meet the needs of the customer by creating service delivery goals."
// Ours, printed from the slots below, name: "Define each goal for delivering services"
// Ours, printed from the slots below, definition: "Define each goal for delivering services, so that everyone working on delivering services can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service level record. The figure that shows it is stated by the service level record. The date it is meant for is stated by the service level record. Who answers for it is stated by the service level record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the direction of service delivery is decided, a product line that sells a service is added or the cause of a delivery shortfall is recorded. It reads the goal, customer experience strategy and stakeholder profile records. It is held to the mission record. The service delivery agent performs it. It writes the service level record."
export const e5_1_2_1: Element = {
  id: "5.1.2.1", level: 4, parent: E5_1_2,
  pcf_id: 20033,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: ServiceLevel, words: "delivering services" }, {
    true_when: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    measure: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    due: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    owner: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceLevel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Mission, source: E5_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ServiceDeliveryAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet the needs of the customer by creating service delivery goals", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
