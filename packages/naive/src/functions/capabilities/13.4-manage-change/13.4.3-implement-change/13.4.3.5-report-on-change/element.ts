import { E13_4_3, E13_4_3_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangeAdoption, ChangeAdoptionComputation, ChangePlan, ChangeReportDocument } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";

// APQC PCF 8.0, element 20146, name: "Report on change"
// APQC PCF 8.0, element 20146, definition: "Reporting on the outcome of the change. Document changes and the impact those changes had on critical assets. Share findings with those within the target audience: those impacted by the change, change champions, stakeholders, etc."
// Ours, printed from the slots below, name: "Write the report on the outcome of a change"
// Ours, printed from the slots below, definition: "Write the report on the outcome of a change, so that its readers know how the outcome of a change stands, and can trust the figures without asking again. Who reads it is stated by the project stakeholder register record. What they decide with it is stated by the change plan record. The period it covers is stated by the change report record. What it says is stated by the change report record. Its figures come from change adoption, which activity 13.4.3.4 computes and the change plan record. When it is due is stated by nothing, because no record says when the report on a change is due. Who stands behind it is stated by the change plan record. It starts when the organizational change record is written or the change adoption record is written. It reads the organizational change, change plan and change adoption records. It is held to the decision rights record. The capabilities agent performs it. It writes the project, metric reading, process, postmortem and project stakeholder register records. It compiles change report."
export const e13_4_3_5: Element = {
  id: "13.4.3.5", level: 4, parent: E13_4_3,
  pcf_id: 20146,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ChangeReportDocument, words: "the outcome of a change" }, {
    readers: proposed({ record: ProjectStakeholderRegister }, TEMPLATE_DRAFT),
    decides: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    period: proposed({ record: ChangeReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ChangeReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ChangeAdoptionComputation, from: E13_4_3_4 }, { record: ChangePlan }], TEMPLATE_DRAFT),
    due: proposed({ none: "no record says when the report on a change is due" }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ChangeReportDocument, type: "compiled", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Postmortem, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ],
  output_types: ["compiled", "stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: ChangeAdoption, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
