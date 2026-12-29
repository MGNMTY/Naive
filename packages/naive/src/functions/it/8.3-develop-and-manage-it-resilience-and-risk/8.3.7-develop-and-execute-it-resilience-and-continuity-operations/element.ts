import { E13_7_3 } from "../../../capabilities/handles.ts";
import { E8_3, E8_3_7_3 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { ChangeControlConformance, ChangeControlConformanceComputation, ContinuityExerciseDue, ContinuityPlanRequest, ItAgent, ItResilienceStrategyDecision, ReleaseDeployed, TrainingRequest } from "../../../shared/owed.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { SoftwareRelease } from "../../../../records/types/software-release.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { CrisisArrangement } from "../../../../records/types/crisis-arrangement.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { Exercise } from "../../../../records/types/exercise.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";

// APQC PCF 8.0, element 20749, name: "Develop and execute IT resilience and continuity operations"
// APQC PCF 8.0, element 20749, definition: "Create and execute a process to rapidly adapt and respond to any internal or external opportunity, demand, disruption, or threat in IT. Maintain continuous IT operations to protect employees, assets, and overall brand equity."
// Ours, printed from the slots below, name: "Run the program for keeping IT ready for a breakdown"
// Ours, printed from the slots below, definition: "Run the program for keeping IT ready for a breakdown, so that the separate work on keeping IT ready for a breakdown adds up to one lasting benefit. The benefit it serves is stated by the IT resilience strategy decision. The work it holds together is stated by the continuity plan record and the change request record. Who takes part is stated by the continuity plan record and the supplier record. The rules it runs by are stated by the policy record. The money it may use is stated by the budget record. Whether the benefit comes is seen from the continuity plan record and change control conformance, which activity 8.3.7.3 computes. It is changed or ended only by the decision rights record. It starts when a release is deployed or a continuity exercise falls due. It reads the change request, software release, continuity plan, supplier, connection, exercise, incident, service, configuration item, policy, people and skill records. The IT agent performs it. It writes the project, crisis arrangement, request, training plan and training record records. It raises a continuity plan request and a training request. It computes change control conformance."
export const e8_3_7: Element = {
  id: "8.3.7", level: 3, parent: E8_3,
  pcf_id: 20749,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.38), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: ItResilienceStrategyDecision, words: "keeping IT ready for a breakdown" }, {
    benefit: proposed({ decision: ItResilienceStrategyDecision }, TEMPLATE_DRAFT),
    work: proposed([{ record: ContinuityPlan }, { record: ChangeRequest }], TEMPLATE_DRAFT),
    members: proposed([{ record: ContinuityPlan }, { record: Supplier }], TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    progress: proposed([{ record: ContinuityPlan }, { computed: ChangeControlConformanceComputation, from: E8_3_7_3 }], TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangeControlConformance, type: "computed", place: "inside", by: ChangeControlConformanceComputation },
    { record: ContinuityPlanRequest, type: "stored", place: "inside" },
    { record: TrainingRequest, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: CrisisArrangement, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: TrainingPlan, type: "stored", place: "inside" },
    { record: TrainingRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ChangeRequest, place: "inside" },
    { record: SoftwareRelease, place: "inside" },
    { record: ContinuityPlan, place: "inside" },
    { record: Supplier, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Exercise, place: "inside" },
    { record: Incident, place: "inside" },
    { record: Service, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Policy, place: "inside" },
    { record: People, place: "inside" },
    { record: Skill, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ReleaseDeployed },
    { kind: "schedule", ref: ContinuityExerciseDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to protect employees , assets , and overall brand equity", DEFINITION_CUE, 1),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
