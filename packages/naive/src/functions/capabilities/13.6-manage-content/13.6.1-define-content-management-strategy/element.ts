import { BUSINESS } from "../../../../core/element-id.ts";
import { E10_2_4, E10_3_3 } from "../../../assets/handles.ts";
import { E13_3_4, E13_4_3, E13_5_3, E13_6, E13_6_1_8, E13_6_2, E13_6_4, E13_6_5, E13_6_6, E13_6_7, E13_8_4 } from "../../handles.ts";
import { E12_5_4 } from "../../../external-relationships/handles.ts";
import { E8_6_4 } from "../../../it/handles.ts";
import { E3_3_9 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { StrategyTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2 } from "../../../service-delivery/handles.ts";
import { CapabilitiesAgent, ContentIntelligence, ContentIntelligenceComputation, ContentStrategyDecision, IntakeFinished } from "../../../shared/owed.ts";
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
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../records/types/publications.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const ContentIntelligenceGapFound = owed("content-intelligence-gap-found", "trigger", "an event with no module yet", "content intelligence shows a gap");

// APQC PCF 8.0, element 21647, name: "Define content management strategy"
// APQC PCF 8.0, element 21647, definition: "Establishing a foundational plan that guides how an organization manages its content through the content lifecycle. Outlining the strategy for organizing, delivering, and facilitating access to enterprise content."
// Ours, printed from the slots below, name: "Set the strategy for the content the business keeps"
// Ours, printed from the slots below, definition: "Set the strategy for the content the business keeps, so that the separate choices about the content the business keeps pull the same way. The goal it serves is stated by the goal record. What stands in the way is stated by content intelligence, which activity 13.6.1.8 computes. The approach chosen is stated by the content strategy decision. What it chooses not to do is stated by the content strategy decision. Why it should work is stated by the support case record and the publications record. Whether it works is seen from the metric reading record. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished or content intelligence shows a gap. It reads the knowledge article, publications and support case records. It is held to the publication policy and decision rights records. The capabilities agent performs it. It writes the request, metric, employee communication, organizational change, project, decision record, knowledge article, process, project stakeholder register and metric reading records. It records the content strategy decision. It computes content intelligence."
export const e13_6_1: Element = {
  id: "13.6.1", level: 3, parent: E13_6,
  pcf_id: 21647,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(StrategyTemplate, { of: KnowledgeArticle, words: "the content the business keeps" }, {
    end: proposed({ record: Goal }, TEMPLATE_DRAFT),
    obstacle: proposed({ computed: ContentIntelligenceComputation, from: E13_6_1_8 }, TEMPLATE_DRAFT),
    approach: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    gives_up: proposed({ decision: ContentStrategyDecision }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: SupportCase }, { record: Publications }], TEMPLATE_DRAFT),
    progress: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ContentStrategyDecision, type: "stored", place: "inside" },
    { record: ContentIntelligence, type: "computed", place: "inside", by: ContentIntelligenceComputation },
    { record: Request, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
    { record: OrganizationalChange, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: KnowledgeArticle, place: "inside" },
    { record: Publications, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: IntakeFinished },
    { kind: "event", ref: ContentIntelligenceGapFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_5,"kind":"control"},{"to":E3_3_9,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E13_6_4,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E13_6_7,"kind":"control"},{"to":E10_2_4,"kind":"control"},{"to":E10_3_3,"kind":"control"},{"to":E13_3_4,"kind":"control"},{"to":E13_4_3,"kind":"control"},{"to":E13_8_4,"kind":"control"},{"to":E8_6_4,"kind":"control"},{"to":E12_5_4,"kind":"control"},{"to":E13_5_3,"kind":"control"},{"to":E13_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
