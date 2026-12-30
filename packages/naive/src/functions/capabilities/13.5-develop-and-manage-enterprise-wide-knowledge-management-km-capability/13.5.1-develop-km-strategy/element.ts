import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_4_3, E13_5, E13_5_2_1, E13_5_3, E13_6_4, E13_6_5, E13_6_6, E13_6_7, E13_8_4 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, IntakeFinished, KmAssessmentComputation, KmStrategyDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const KmAssessmentGapFound = owed("km-assessment-gap-found", "trigger", "an event with no module yet", "the KM assessment shows a gap");

// APQC PCF 8.0, element 11095, name: "Develop KM strategy"
// APQC PCF 8.0, element 11095, definition: "Creating a plan for managing the organization's knowledge base. Determine what kind of specialized knowledge the organization possesses, which elements of this collective knowledge can prove beneficial, how to capture and maintain this knowledge, how to grant access to this library of information, and how the organization should proceed."
// Ours, printed from the slots below, name: "Set the strategy for keeping and reusing what the business knows"
// Ours, printed from the slots below, definition: "Set the strategy for keeping and reusing what the business knows, so that the separate choices about keeping and reusing what the business knows pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by km assessment, which activity 13.5.2.1 computes. The approach chosen is stated by the KM strategy decision. What it chooses not to do is stated by the KM strategy decision. Why it should work is stated by the KM strategy decision. Whether it works is seen from the metric reading record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal, strategic initiative and knowledge article records. It is held to the decision rights record. The capabilities agent performs it. It writes the request, metric, employee communication, organizational change, project, process, decision record, knowledge article and project stakeholder register records. It records the KM strategy decision."
export const e13_5_1: Element = {
  id: "13.5.1", level: 3, parent: E13_5,
  pcf_id: 11095,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: KnowledgeArticle, words: "keeping and reusing what the business knows" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    approach: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    progress: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KmStrategyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: StrategicInitiative, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: KmAssessmentGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_5_3,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_5,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E13_8_4,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
