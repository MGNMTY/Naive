import { E13, E13_5, E13_5_2_1, E13_5_4_2, E13_5_4_3 } from "../../handles.ts";
import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmApproachChangeDecision, KmAssessmentComputation, KmStrategyDecision } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { EmployeeCommunication } from "../../../../records/types/employee-communication.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { ProjectStep } from "../../../../records/types/project-step.record.ts";
import { Request } from "../../../../records/types/request.record.ts";

const KmAssessmentFellBelowLine = owed("km-assessment-fell-below-line", "trigger", "an event with no module yet", "the KM assessment falls below a line");
const KmUseOutgrewInfrastructure = owed("km-use-outgrew-infrastructure", "trigger", "an event with no module yet", "use of the knowledge base outgrows its infrastructure");

// APQC PCF 8.0, element 20969, name: "Evolve and sustain KM capabilities"
// APQC PCF 8.0, element 20969, definition: "Developing resources for improved knowledge management and knowledge engineering. Suggested KPIs"
// Ours, printed from the slots below, name: "Sustain the capability for keeping knowledge as the business grows"
// Ours, printed from the slots below, definition: "Sustain the capability for keeping knowledge as the business grows, so that the business can do what keeping knowledge as the business grows asks of it when it is needed. What it lets the business do is stated by the KM strategy decision. How well it can do it today is stated by km assessment, which activity 13.5.2.1 computes. How well it needs to is stated by the metric record. It rests on the KM approach change decision, the request record that activity 13.5.4.2 writes and the request record that activity 13.5.4.3 writes. What the shortfall costs is stated by nothing, because nobody has put a price on knowledge falling out of use. Who answers for it is stated by the KM strategy decision. It starts when the KM assessment falls below a line or use of the knowledge base outgrows its infrastructure. It reads the performance assessment record. It is held to the KM strategy record. The capabilities agent performs it. It writes the request, employee communication, process improvement, project step, knowledge article, metric, project stakeholder register and decision record records. It records the KM approach change decision."
export const e13_5_4: Element = {
  id: "13.5.4", level: 3, parent: E13_5,
  pcf_id: 20969,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.55), content: proposed("sustain", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: KnowledgeArticle, words: "keeping knowledge as the business grows" }, {
    does: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    level: proposed({ computed: KmAssessmentComputation, from: E13_5_2_1 }, TEMPLATE_DRAFT),
    needed: proposed({ record: Metric }, TEMPLATE_DRAFT),
    rests_on: proposed([{ decision: KmApproachChangeDecision }, { record: Request, writer: E13_5_4_2 }, { record: Request, writer: E13_5_4_3 }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "nobody has put a price on knowledge falling out of use" }, TEMPLATE_DRAFT),
    owner: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: KmApproachChangeDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: EmployeeCommunication, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: ProjectStep, type: "stored", place: "inside" },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: PerformanceAssessment, place: "inside" }], VIEW_DRAFT),
  controls: proposed([{ ref: KmStrategyDecision, source: E13 }], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: KmAssessmentFellBelowLine },
    { kind: "event", ref: KmUseOutgrewInfrastructure },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
