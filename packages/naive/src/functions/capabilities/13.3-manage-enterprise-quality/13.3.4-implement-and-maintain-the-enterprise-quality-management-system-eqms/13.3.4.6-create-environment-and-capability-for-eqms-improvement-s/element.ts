import { E13_3_4, E13_3_4_5, E13_3_4_6 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EqmsAssessmentComputation, QualityPlan, QualitySupportRequest } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { PeopleProgram } from "../../../../../records/types/people-program.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { ProjectStakeholderRegister } from "../../../../../records/types/project-stakeholder-register.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 17504, name: "Create environment and capability for EQMS improvement(s)"
// APQC PCF 8.0, element 17504, definition: "Rewarding excellence in quality. Create and maintain quality partnerships. Maintain talent capabilities and competencies. Incorporate EQMS messaging into communication channels. Transfer proven EQMS methods. Consider factors such as EQMS reviews and gap assessments and the alignment and compatibility of business processes and quality. Adopt Lean principles."
// Ours, printed from the slots below, name: "Build the capability for improving the quality system"
// Ours, printed from the slots below, definition: "Build the capability for improving the quality system, so that the business can do what improving the quality system asks of it when it is needed. What it lets the business do is stated by the quality plan record. How well it can do it today is stated by eqms assessment, which activity 13.3.4.5 computes. How well it needs to is stated by the quality plan record. It rests on the request record that activity 13.3.4.6 writes. What the shortfall costs is stated by nothing, because no record says what it costs when the quality system does not improve. Who answers for it is stated by the decision rights record. It starts when the metric reading record is written or the performance assessment record is written. It reads the quality characteristic, quality plan, postmortem, metric reading and performance assessment records. It is held to the decision rights record. The capabilities agent performs it. It writes the knowledge article, project stakeholder register, request and people program records."
export const e13_3_4_6: Element = {
  id: "13.3.4.6", level: 4, parent: E13_3_4,
  pcf_id: 17504,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.46), content: proposed("build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: QualitySupportRequest, words: "improving the quality system" }, {
    does: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    level: proposed({ computed: EqmsAssessmentComputation, from: E13_3_4_5 }, TEMPLATE_DRAFT),
    needed: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: Request, writer: E13_3_4_6 }, TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what it costs when the quality system does not improve" }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: ProjectStakeholderRegister, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: PeopleProgram, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: QualityCharacteristic, place: "inside" },
    { record: QualityPlan, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: PerformanceAssessment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_3_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
