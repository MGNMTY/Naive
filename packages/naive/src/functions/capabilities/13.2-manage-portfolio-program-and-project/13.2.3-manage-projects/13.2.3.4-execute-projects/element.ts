import { E13_2_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, LessonLearnedRequest, ProjectStatusReportDocument, WorkItem } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStep } from "../../../../../records/types/project-step.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 16414, name: "Execute projects"
// APQC PCF 8.0, element 16414, definition: "Implementing the business projects of the organization. Evaluate the impact of project management. Record and report the status of the project. Manage the project scope. Promote and sustain activities and involvement. Realign and revamp the project management strategy and approach."
// Ours, printed from the slots below, name: "Carry out the project for work that has started"
// Ours, printed from the slots below, definition: "Carry out the project for work that has started, so that work that has started is finished once, on time, for what was agreed. What it makes is stated by the project record. What is in it and out of it is stated by the project record and the requirement record. When it starts and ends is stated by the project record. The money and hours it may use are stated by the project record. Who works on it is stated by the project record and the people record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when a request to start a project arrives, a project milestone falls due or a project's end date arrives. It reads the project, requirement, people, metric reading and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It writes the project, performance assessment and project step records. It raises a lesson learned request. It compiles project status report."
export const e13_2_3_4: Element = {
  id: "13.2.3.4", level: 4, parent: E13_2_3,
  pcf_id: 16414,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: Project, words: "work that has started" }, {
    result: proposed({ record: Project }, TEMPLATE_DRAFT),
    scope: proposed([{ record: Project }, { record: Requirement }], TEMPLATE_DRAFT),
    dates: proposed({ record: Project }, TEMPLATE_DRAFT),
    cost: proposed({ record: Project }, TEMPLATE_DRAFT),
    people: proposed([{ record: Project }, { record: People }], TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Project, type: "stored", place: "inside" },
    { record: ProjectStatusReportDocument, type: "compiled", place: "inside" },
    { record: LessonLearnedRequest, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored","compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: People, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
