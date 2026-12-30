import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_3, E13_3_4_3, E13_3_4_5, E13_3_4_6 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { SystemTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualityPlan, QualitySupportRequest } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { PeopleProgram } from "../../../../records/types/people-program.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const QualityPlanFirstAccepted = owed("quality-plan-first-accepted", "trigger", "an event with no module yet", "the quality plan is accepted for the first time");
const QualityManagementReviewDue = owed("quality-management-review-due", "trigger", "a schedule with no module yet", "the yearly management review of quality falls due");

// APQC PCF 8.0, element 17498, name: "Implement and maintain the enterprise quality management system (EQMS)"
// APQC PCF 8.0, element 17498, definition: "Establishing and administering the software that manages content and business processes for quality and compliance across the value chain. Define the quality strategy. Plan and deploy the EQMS scope, targets, and goals. Identify core process controls and metric. Develop EQMS governance. Assess the performance of EQMS. Encourage improvements in EQMS."
// Ours, printed from the slots below, name: "Keep up the system for managing quality across the business"
// Ours, printed from the slots below, definition: "Keep up the system for managing quality across the business, so that those who rely on managing quality across the business can count on it to work, and know what happens when it does not. What it does for its users is stated by the quality plan record. What it is made of is stated by the quality plan record, the process record and the postmortem record. What it is connected to is stated by the request record that activity 13.3.4.3 writes and the request record that activity 13.3.4.6 writes. Who uses it is stated by the process record. How well it is working is seen from eqms assessment, which activity 13.3.4.5 computes. What happens when it fails is stated by nothing, because no record says what happens when the quality system itself fails. Who answers for it is stated by the quality plan record. It starts when the quality plan is accepted for the first time or the yearly management review of quality falls due. It reads the quality characteristic, quality plan, postmortem, metric reading, obligation and goal records. It is held to the values and decision rights records. The capabilities agent performs it. It writes the quality plan, performance assessment, request, people program, decision record, process, metric, metric reading, project, knowledge article and project stakeholder register records. It raises a quality support request."
export const e13_3_4: Element = {
  id: "13.3.4", level: 3, parent: E13_3,
  pcf_id: 17498,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.5), content: proposed("keep up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(SystemTemplate, { of: QualityPlan, words: "managing quality across the business" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    parts: proposed([{ record: QualityPlan }, { record: Process }, { record: Postmortem }], TEMPLATE_DRAFT),
    connects: proposed([{ record: Request, writer: E13_3_4_3 }, { record: Request, writer: E13_3_4_6 }], TEMPLATE_DRAFT),
    users: proposed({ record: Process }, TEMPLATE_DRAFT),
    state: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    failure: proposed({ none: "no record says what happens when the quality system itself fails" }, TEMPLATE_DRAFT),
    owner: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: QualityPlan, type: "stored", place: "inside" },
    { record: PerformanceAssessment, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: QualitySupportRequest, type: "stored", place: "inside" },
    { record: PeopleProgram, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Goal, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: Values, source: E13 },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: QualityPlanFirstAccepted },
    { kind: "schedule", ref: QualityManagementReviewDue },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
