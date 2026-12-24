import { E13_2_3_4 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ProjectStatusReportDocument, WorkItem } from "../../../../../shared/owed.ts";
import { ProjectStakeholderRegister } from "../../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 16415, name: "Report the status of project"
// APQC PCF 8.0, element 16415, definition: "Recording and documenting the current status and position of the project. Record and report items such as completed tasks, incomplete tasks, planned tasks, and problems faced."
// Ours, printed from the slots below, name: "Write the report on a running project"
// Ours, printed from the slots below, definition: "Write the report on a running project, so that its readers know how a running project stands, and can trust the figures without asking again. Who reads it is stated by the project stakeholder register record. What they decide with it is stated by the project record. The period it covers is stated by the project status report record. What it says is stated by the project status report record. Its figures come from the project record and the work item record. When it is due is stated by the project stakeholder register record. Who stands behind it is stated by the project record. It starts when the project record is written. It reads the project and work item records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It compiles project status report."
export const e13_2_3_4_2: Element = {
  id: "13.2.3.4.2", level: 5, parent: E13_2_3_4,
  pcf_id: 16415,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ProjectStatusReportDocument, words: "a running project" }, {
    readers: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    decides: proposed({ record: Project }, TEMPLATE_DRAFT),
    period: proposed({ record: ProjectStatusReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ProjectStatusReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: Project }, { record: WorkItem }], TEMPLATE_DRAFT),
    due: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ProjectStatusReportDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: WorkItem, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
