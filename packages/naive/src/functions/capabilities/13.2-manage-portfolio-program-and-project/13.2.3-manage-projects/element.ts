import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_2, E13_7_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, ItRequirementsRequest, LessonLearnedRequest, PortfolioGovernanceDecision, ProjectActivationDecision, ProjectResourcesRequest, ProjectStatusReportDocument } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";

const ProjectStartRequested = owed("project-start-requested", "trigger", "a request with no module yet", "a request to start a project arrives");
const ProjectMilestoneDue = owed("project-milestone-due", "trigger", "a schedule with no module yet", "a project milestone falls due");
const ProjectEndDateDue = owed("project-end-date-due", "trigger", "a schedule with no module yet", "a project's end date arrives");

// APQC PCF 8.0, element 16410, name: "Manage projects"
// APQC PCF 8.0, element 16410, definition: "Establishing the scope of the projects. Create plans for implementing the projects. Initiate projects. Review and report project performance to management. Close projects."
// Ours, printed from the slots below, name: "Manage the project for each piece of one-off work"
// Ours, printed from the slots below, definition: "Manage the project for each piece of one-off work, so that each piece of one-off work is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record and the budget record. Who works on it is stated by the project record and the team plan record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, goal, strategic initiative, budget, team plan, people and metric reading records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project, performance assessment, metric, project step, decision record, request and metric reading records. It records the project activation decision. It raises a project resources request, an IT requirements request and a lesson learned request. It compiles project status report."
export const e13_2_3: Element = {
  id: "13.2.3", level: 3, parent: E13_2,
  pcf_id: 16410,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "each piece of one-off work" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed({ record: Project }, TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    people: proposed([{ record: Project }, { record: TeamPlan }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectActivationDecision, type: "stored", place: "inside" },
    { record: ProjectStatusReportDocument, type: "compiled", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: ProjectResourcesRequest, type: "stored", place: "inside" },
    { record: ItRequirementsRequest, type: "stored", place: "inside" },
    { record: LessonLearnedRequest, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: Budget, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PortfolioGovernanceDecision, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "request", ref: ProjectStartRequested },
    { kind: "schedule", ref: ProjectMilestoneDue },
    { kind: "schedule", ref: ProjectEndDateDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"}], PAIRWISE_ARROWS, 0.96),
};
