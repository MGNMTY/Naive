import { E8_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, ServiceManagementStrategyDecision, VenturePhaseControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20675, name: "Establish IT service management strategy and goals"
// APQC PCF 8.0, element 20675, definition: "Implementing strategy for designing, delivering, managing, and improving the way information technology be used in the organization. The goal of IT Service Management is to ensure that the right processes, people, and technology are in place to meet business goals."
// Ours, printed from the slots below, name: "Set each goal for running IT services"
// Ours, printed from the slots below, definition: "Set each goal for running IT services, so that everyone working on running IT services can tell what is meant to become true, and whether it has. What is true once it is met is stated by the service management strategy decision. The figure that shows it is stated by the service management strategy decision. The date it is meant for is stated by the service management strategy decision. Who answers for it is stated by the service management strategy decision. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the goal, service and incident records. It is held to the decision rights and venture phase records. The founder performs it. It writes the goal and request records. It records the service management strategy decision."
export const e8_2_4_1: Element = {
  id: "8.2.4.1", level: 4, parent: E8_2_4,
  pcf_id: 20675,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(GoalTemplate, { of: ServiceManagementStrategyDecision, words: "running IT services" }, {
    true_when: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    measure: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    due: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    owner: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: Goal, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E8_2_4 },
    { ref: VenturePhaseControl, source: E8_2_4 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet business goals", DEFINITION_CUE, 1, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
