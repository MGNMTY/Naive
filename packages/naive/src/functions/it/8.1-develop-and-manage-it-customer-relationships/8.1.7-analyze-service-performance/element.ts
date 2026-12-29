import { E13_1_5, E13_8_10, E13_8_11 } from "../../../capabilities/handles.ts";
import { E8_1, E8_1_7_1 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E11_3_1 } from "../../../risk-and-compliance/handles.ts";
import { E5_1_2, E5_3_1 } from "../../../service-delivery/handles.ts";
import { BreachActionDecision, ItAgent, ItPerformanceReportDocument, ItServicePerformance, ItServicePerformanceComputation, PeriodEnded } from "../../../shared/owed.ts";
import { E1_3_7 } from "../../../strategy/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { Bug } from "../../../../records/types/bug.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { Ranking } from "../../../../records/types/ranking.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";

const ItServiceLevelBreached = owed("it-service-level-breached", "trigger", "an event with no module yet", "an IT service level is breached");

// APQC PCF 8.0, element 20648, name: "Analyze service performance"
// APQC PCF 8.0, element 20648, definition: "Proactively manage IT service levels against IT customer requirements."
// Ours, printed from the slots below, name: "Review the performance of the IT services people use"
// Ours, printed from the slots below, definition: "Review the performance of the IT services people use, so that where the IT services people use falls short is seen while there is still time to act. What was expected is stated by the service level record. What happened is stated by the incident record, the service request record and the support case record. How far apart the two are is it service performance, which activity 8.1.7.1 computes. Why they differ is stated by the incident record and the bug record. What is done about it is stated by the breach action decision. It starts when a period ends or an IT service level is breached. It reads the service level, incident, service request, support case, bug, spend register, service and metric reading records. The IT agent performs it. It writes the decision record, request, artifact and ranking records. It records the breach action decision. It computes it service performance. It compiles IT performance report."
export const e8_1_7: Element = {
  id: "8.1.7", level: 3, parent: E8_1,
  pcf_id: 20648,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("review", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ServiceLevel, words: "the IT services people use" }, {
    expected: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    happened: proposed([{ record: Incident }, { record: ServiceRequest }, { record: SupportCase }], TEMPLATE_DRAFT),
    gap: proposed({ computed: ItServicePerformanceComputation, from: E8_1_7_1 }, TEMPLATE_DRAFT),
    causes: proposed([{ record: Incident }, { record: Bug }], TEMPLATE_DRAFT),
    answer: proposed({ decision: BreachActionDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItServicePerformance, type: "computed", place: "inside", by: ItServicePerformanceComputation },
    { record: BreachActionDecision, type: "stored", place: "inside" },
    { record: ItPerformanceReportDocument, type: "compiled", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: Artifact, type: "stored", place: "inside" },
    { record: Ranking, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["computed","stored","compiled", "stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: ServiceLevel, place: "inside" },
    { record: Incident, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Bug, place: "inside" },
    { record: SpendRegister, place: "inside" },
    { record: Service, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([], VIEW_DRAFT),
  mechanism: proposed({ role: ItAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "schedule", ref: PeriodEnded },
    { kind: "event", ref: ItServiceLevelBreached },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_8_10,"kind":"input"},{"to":E11_3_1,"kind":"input"},{"to":E13_1_5,"kind":"input"},{"to":E13_8_11,"kind":"input"},{"to":E5_1_2,"kind":"input"},{"to":E1_3_7,"kind":"input"},{"to":E5_3_1,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
