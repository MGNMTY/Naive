import { E13_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PortfolioGovernanceDecision, ProgramPerformanceReportDocument } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 16409, name: "Review and report program performance"
// APQC PCF 8.0, element 16409, definition: "Evaluating and documenting the performance of business programs. Evaluate the performance of the programs. Create reports on the basis of the analysis. Use performance indicators and metrics such as desired/achieved goals, completion dates, issues and defects, and cost effectiveness."
// Ours, printed from the slots below, name: "Write the report on the progress of a program"
// Ours, printed from the slots below, definition: "Write the report on the progress of a program, so that its readers know how the progress of a program stands, and can trust the figures without asking again. Who reads it is stated by the project stakeholder register record. What they decide with it is stated by the portfolio governance decision. The period it covers is stated by the program performance report record. What it says is stated by the program performance report record. Its figures come from the project record, the goal record and the budget record. When it is due is stated by nothing, because the design says the program review falls due, but no record holds its date. Who stands behind it is stated by the project record. It starts when the project record is written. It reads the project, goal and budget records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the performance assessment record. It compiles program performance report."
export const e13_2_2_4: Element = {
  id: "13.2.2.4", level: 4, parent: E13_2_2,
  pcf_id: 16409,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.56), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ProgramPerformanceReportDocument, words: "the progress of a program" }, {
    readers: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    decides: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: ProgramPerformanceReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ProgramPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Project }, { record: Goal }, { record: Budget }], TEMPLATE_DRAFT),
    due: proposed({ none: "the design says the program review falls due, but no record holds its date" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProgramPerformanceReportDocument, type: "compiled", place: "inside" }, { record: PerformanceAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
