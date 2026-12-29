import { E13_4_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

// APQC PCF 8.0, element 11139, name: "Assess readiness for change"
// APQC PCF 8.0, element 11139, definition: "Determining the level of preparedness of the conditions, attitudes, and resources at all levels in the organization needed for change to happen successfully. Define scope of the proposed change. Select the tools for a change readiness assessment."
// Ours, printed from the slots below, name: "Make the assessment of people's readiness for a change"
// Ours, printed from the slots below, definition: "Make the assessment of people's readiness for a change, so that whether people's readiness for a change is good enough is known from evidence, and something is done about it. What is looked at is stated by the people record and the project stakeholder register record. It is held against nothing, because no record says how ready people must be before a change starts. The evidence is stated by the project stakeholder register record and the team plan record. What was found is stated by the change plan record. Who judges is stated by the change plan record. What is done about it is stated by the change plan record. It starts when the project stakeholder register record is written. It reads the project, people, team plan and project stakeholder register records. It is held to the decision rights record. The capabilities agent performs it. It writes the decision record, metric and metric reading records."
export const e13_4_1_2: Element = {
  id: "13.4.1.2", level: 4, parent: E13_4_1,
  pcf_id: 11139,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: ChangePlan, words: "people's readiness for a change" }, {
    of: proposed([{ record: People }, { record: ProjectStakeholderRegister }], TEMPLATE_DRAFT),
    against: proposed({ none: "no record says how ready people must be before a change starts" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: ProjectStakeholderRegister }, { record: TeamPlan }], TEMPLATE_DRAFT),
    found: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    by: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
    next: proposed({ record: ChangePlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ProjectStakeholderRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
