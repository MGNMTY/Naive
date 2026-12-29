import { E8_1_7, E8_1_7_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ReportTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BreachActionDecision, ItAgent, ItPerformanceReportDocument, ItServicePerformance, ItServicePerformanceComputation } from "../../../../shared/owed.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";

// APQC PCF 8.0, element 20938, name: "Synthesize and distribute IT performance information"
// APQC PCF 8.0, element 20938, definition: "Providing stakeholders with collected IT performance measures for further development based on evaluation."
// Ours, printed from the slots below, name: "Send the report on each IT service beside its promised level"
// Ours, printed from the slots below, definition: "Send the report on each IT service beside its promised level, so that its readers know how each IT service beside its promised level stands, and can trust the figures without asking again. Who reads it is stated by the service record. What they decide with it is stated by the breach action decision. The period it covers is stated by the IT performance report record. What it says is stated by the IT performance report record. Its figures come from it service performance, which activity 8.1.7.1 computes, the service request record, the support case record and the spend register record. When it is due is stated by the IT performance report record. Who stands behind it is stated by the service record. It starts when the it service performance record is written or the breach action decision is taken. It reads the it service performance, breach action, service request, support case, spend register, service, service level, metric reading and incident records. The IT agent performs it. It writes the artifact record. It compiles IT performance report."
export const e8_1_7_4: Element = {
  id: "8.1.7.4", level: 4, parent: E8_1_7,
  pcf_id: 20938,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.47), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: ItPerformanceReportDocument, words: "each IT service beside its promised level" }, {
    readers: proposed({ record: Service }, TEMPLATE_DRAFT),
    decides: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
    period: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    content: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    source: proposed([{ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, { record: ServiceRequest }, { record: SupportCase }, { record: SpendRegister }], TEMPLATE_DRAFT),
    due: proposed({ record: ItPerformanceReportDocument }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Service }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: Artifact, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["compiled", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItServicePerformance, place: "inside" },
    { record: BreachActionDecision, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Service, place: "inside" },
    { record: ServiceLevel, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
