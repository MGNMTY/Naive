import { E13, E13_2, E13_7_3 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_4_5 } from "../../../risk-and-compliance/handles.ts";
import { CapabilitiesAgent, PortfolioGovernanceDecision, ProgramPerformanceReportDocument } from "../../../shared/owed.ts";
import { E1_3_6 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Relationship } from "../../../../records/types/relationship.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ProjectsShareGoal = owed("projects-share-goal", "trigger", "an event with no module yet", "two or more projects share a goal");
const ProgramReviewDue = owed("program-review-due", "trigger", "a schedule with no module yet", "the program review falls due");

// APQC PCF 8.0, element 16405, name: "Manage programs"
// APQC PCF 8.0, element 16405, definition: "Establishing, implementing, and managing business programs. Successfully handle related projects that together constitute a program. Establish the program structure and approach. Coordinate with stakeholders and partners. Execute the program. Assess and report the performance of the program. Coordinate and prioritize resources across projects. Manage links between the projects and the overall costs and risks of the program."
// Ours, printed from the slots below, name: "Manage the program for a goal that takes several projects"
// Ours, printed from the slots below, definition: "Manage the program for a goal that takes several projects, so that the separate work on a goal that takes several projects adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the project record. Who takes part is stated by the project stakeholder register record and the people record. The rules it runs by are stated by the portfolio governance decision. The money it may use is stated by the project record and the budget record. Whether the benefit comes is seen from the program performance report record. It is changed or ended only by the portfolio governance decision. It starts when two or more projects share a goal or the program review falls due. It reads the project, goal, people, relationship and budget records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project, project stakeholder register, performance assessment, decision record and request records. It compiles program performance report."
export const e13_2_2: Element = {
  id: "13.2.2", level: 3, parent: E13_2,
  pcf_id: 16405,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: Project, words: "a goal that takes several projects" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    members: proposed([{ record: ProjectStakeholderRegister }, { record: People }], TEMPLATE_DRAFT),
    rules: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed({ record: ProgramPerformanceReportDocument }, TEMPLATE_DRAFT),
    ends: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: ProgramPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: People, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Budget, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ProjectsShareGoal },
    { kind: "schedule", ref: ProgramReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E11_4_5,"kind":"input"},{"to":E13_7_3,"kind":"input"},{"to":E1_3_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
