import { E13_2_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, PortfolioGovernanceDecision, ProgramPerformanceReportDocument } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 16408, name: "Manage program execution"
// APQC PCF 8.0, element 16408, definition: "Administering and implementing business programs. Implement and execute programs with the intention of improving an organization's performance. Execute all the individual projects of the program to ensure the desired success."
// Ours, printed from the slots below, name: "Run the program for a goal whose projects are under way"
// Ours, printed from the slots below, definition: "Run the program for a goal whose projects are under way, so that the separate work on a goal whose projects are under way adds up to one lasting benefit. The benefit it serves is stated by the goal record. The work it holds together is stated by the project record. Who takes part is stated by the project stakeholder register record. The rules it runs by are stated by the portfolio governance decision. The money it may use is stated by the project record and the budget record. Whether the benefit comes is seen from the project record and the program performance report record. It is changed or ended only by the portfolio governance decision. It starts when two or more projects share a goal or the program review falls due. It reads the project and budget records. It is held to the portfolio governance record. The capabilities agent performs it. It writes the project record."
export const e13_2_2_3: Element = {
  id: "13.2.2.3", level: 4, parent: E13_2_2,
  pcf_id: 16408,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProgramTemplate, { of: Project, words: "a goal whose projects are under way" }, {
    benefit: proposed({ record: Goal }, TEMPLATE_DRAFT),
    work: proposed({ record: Project }, TEMPLATE_DRAFT),
    members: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    rules: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
    cost: proposed([{ record: Project }, { record: Budget }], TEMPLATE_DRAFT),
    progress: proposed([{ record: Project }, { record: ProgramPerformanceReportDocument }], TEMPLATE_DRAFT),
    ends: proposed({ decision: PortfolioGovernanceDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Project, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Budget, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PortfolioGovernanceDecision, source: E13_2_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure the desired success", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
