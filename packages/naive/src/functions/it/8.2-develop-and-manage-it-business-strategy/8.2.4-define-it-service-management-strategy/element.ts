import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_1_4, E13_6_4 } from "../../../capabilities/handles.ts";
import { E8_1_6, E8_1_7, E8_2, E8_2_4_7, E8_2_5, E8_3_8, E8_5_5, E8_7_3, E8_7_6, E8_7_7, E8_7_8 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_3_3, E5_3_4, E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { IntakeFinished, ItAgent, ItPerformance, ItPerformanceComputation, ServiceManagementStrategyDecision, VenturePhaseControl } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { People } from "../../../../records/types/people.record.ts";

const ServiceKindsChanged = owed("service-kinds-changed", "trigger", "an event with no module yet", "the services in the catalog change kind");

// APQC PCF 8.0, element 20674, name: "Define IT service management strategy"
// APQC PCF 8.0, element 20674, definition: "Defining perspective, position, plans, and patterns needed to execute designing, delivering, managing, and improving the way information technology is used within an organization."
// Ours, printed from the slots below, name: "Decide the strategy for running IT services"
// Ours, printed from the slots below, definition: "Decide the strategy for running IT services, so that the separate choices about running IT services pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by the incident record. The approach chosen is stated by the service management strategy decision. What it chooses not to do is stated by the service management strategy decision. Why it should work is stated by the service management strategy decision. Whether it works is seen from it performance, which activity 8.2.4.7 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the services in the catalog change kind. It reads the process, support policy, goal, service, incident, connection, spend register and people records. It is held to the decision rights and venture phase records. The IT agent performs it. It writes the goal, service, requirement, request, project and change request records. It records the service management strategy decision. It computes it performance."
export const e8_2_4: Element = {
  id: "8.2.4", level: 3, parent: E8_2,
  pcf_id: 20674,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("decide", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: ServiceManagementStrategyDecision, words: "running IT services" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: Incident }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: ServiceManagementStrategyDecision }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ItPerformanceComputation, from: E8_2_4_7 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ServiceManagementStrategyDecision, type: "stored", place: "inside" },
    { record: ItPerformance, type: "computed", place: "inside", by: ItPerformanceComputation },
    { record: Goal, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: Requirement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: ChangeRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Service, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: People, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: VenturePhaseControl, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ServiceKindsChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to execute designing", DEFINITION_CUE, 0.79, ["grounded"]),
  arrows: proposed([{"to":E5_3_3,"kind":"control"},{"to":E5_3_4,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E8_3_8,"kind":"control"},{"to":E8_5_5,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E8_7_7,"kind":"control"},{"to":E13_1_4,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_1_6,"kind":"control"},{"to":E8_1_7,"kind":"control"},{"to":E8_2_5,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E13_6_4,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
