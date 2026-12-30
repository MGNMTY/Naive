import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4, E13_4_2_9, E13_4_3_4 } from "../../handles.ts";
import { readsAndWritesExist } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PlanTemplate } from "../../../metamodel/head-nouns.ts";
import { DEFINITION_CUE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent, ChangeAdoptionComputation, ChangePlan } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ChangeRequested = owed("change-requested", "trigger", "a request with no module yet", "a request for change arrives");
const ProcessRedesigned = owed("process-redesigned", "trigger", "an event with no module yet", "a process is redesigned");
const ProcessChangeProjectOpened = owed("process-change-project-opened", "trigger", "an event with no module yet", "a project of kind process change is opened");

// APQC PCF 8.0, element 21457, name: "Plan for change"
// APQC PCF 8.0, element 21457, definition: "Evaluating impact and planning change activities. Spanning the lifecycle of change from initial concept, to designing, implementing, and sustaining the change, change planning identifies the activities to engage and enable the stakeholders and all impacted by the change. Change plans should address the interplay between people, process, technology, and knowledge to guide the transition, or transformation, from current state to the future state."
// Ours, printed from the slots below, name: "Write the plan for a change to how the business works"
// Ours, printed from the slots below, definition: "Write the plan for a change to how the business works, so that those who work on a change to how the business works reach one result by a date, and each knows their part. The result it is meant to reach is stated by the change plan record. The work that gets there is stated by the change plan record. Who does each part is stated by the change plan record. By when each part is done is stated by the change plan record and the project record. The money and hours it may use are stated by the request record that activity 13.4.2.9 writes. What it takes for granted is stated by the change plan record. Whether it is on course is seen from change adoption, which activity 13.4.3.4 computes. It is approved only by the decision rights record. It starts when a request for change arrives, a process is redesigned or a project of kind process change is opened. It reads the project, process, people, team plan, goal and risk records. It is held to the decision rights record. The capabilities agent performs it. It writes the change plan, project stakeholder register, request, metric, organizational change, performance assessment, project, decision record, metric reading and process records."
export const e13_4_1: Element = {
  id: "13.4.1", level: 3, parent: E13_4,
  pcf_id: 21457,
  verb: { generic: proposed("create", TEMPLATE_DRAFT), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PlanTemplate, { of: ChangePlan, words: "a change to how the business works" }, {
    result: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    work: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    who: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    dates: proposed([{ record: ChangePlan }, { record: Project }], TEMPLATE_DRAFT),
    cost: proposed({ record: Request, writer: E13_4_2_9 }, TEMPLATE_DRAFT),
    assumptions: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ChangePlan, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Risk, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: ChangeRequested },
    { kind: "event", ref: ProcessRedesigned },
    { kind: "event", ref: ProcessChangeProjectOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to engage and enable the stakeholders and all impacted by the change", DEFINITION_CUE, 0.81, ["grounded"]),
  arrows: proposed([{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
