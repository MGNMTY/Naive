import { E13_2_3_4, E13_2_3_4_5 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { EventTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, LessonLearnedRequest, ProjectStatusReportDocument } from "../../../../../shared/owed.ts";
import { Meeting } from "../../../../../../records/types/meeting.record.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { ProjectStakeholderRegister } from "../../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 21455, name: "Conduct Project Reviews with Program Managers and other stakeholders"
// APQC PCF 8.0, element 21455, definition: "Hold post project reviews, lessons learned, or After Action Reviews (AARs) at the end of each project to understand what could be improved during future projects."
// Ours, printed from the slots below, name: "Hold each event for looking back on a project"
// Ours, printed from the slots below, definition: "Hold each event for looking back on a project, so that the people looking back on a project needs settle in one sitting what they could not settle apart. What it is for is stated by the project record and the meeting record. Who must be there is stated by the project stakeholder register record and the meeting record. When and where is stated by the meeting record. What is gone through is stated by the meeting record and the project status report record. What came out of it is stated by a lesson learned request that task 13.2.3.4.5 raises and the meeting record. It starts when the project record is written or the project status report record is written. It reads the project, metric reading and project status report records. It is held to the portfolio governance and decision rights records. The capabilities agent performs it. It raises a lesson learned request."
export const e13_2_3_4_5: Element = {
  id: "13.2.3.4.5", level: 5, parent: E13_2_3_4,
  pcf_id: 21455,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("hold", TEMPLATE_DRAFT) },
  object: proposed(objectOf(EventTemplate, { of: Project, words: "looking back on a project" }, {
    purpose: proposed([{ record: Project }, { record: Meeting }], TEMPLATE_DRAFT),
    people: proposed([{ record: ProjectStakeholderRegister }, { record: Meeting }], TEMPLATE_DRAFT),
    when: proposed({ record: Meeting }, TEMPLATE_DRAFT),
    agenda: proposed([{ record: Meeting }, { record: ProjectStatusReportDocument }], TEMPLATE_DRAFT),
    outcome: proposed([{ request: LessonLearnedRequest, raised_by: E13_2_3_4_5 }, { record: Meeting }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: LessonLearnedRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: ProjectStatusReportDocument, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
