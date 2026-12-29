import { E8_7_6, E8_7_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, OperationsHealth, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20906, name: "Operate and monitor online systems"
// APQC PCF 8.0, element 20906, definition: "Operating and defining methodology of assessment for measuring and monitoring performance of online systems against its expected result."
// Ours, printed from the slots below, name: "Run and watch the performance of each online system"
// Ours, printed from the slots below, definition: "Run and watch the performance of each online system, so that where each online system falls short is seen while there is still time to act. What was expected is stated by the service level record. What happened is stated by the connection record. How far apart the two are is operations health, which activity 8.7.6.1 computes. Why they differ is stated by the incident record. What is done about it is stated by the incident record. It starts when a probe fails, a check fails or a job misses. It reads the connection and service records. The IT agent performs it. It writes the service, metric, metric reading and request records. It computes operations health."
export const e8_7_6_1: Element = {
  id: "8.7.6.1", level: 4, parent: E8_7_6,
  pcf_id: 20906,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.59), content: proposed("run and watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: Connection, words: "each online system" }, {
    expected: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    happened: proposed({ record: Connection }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OperationsHealthComputation, from: E8_7_6_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ record: Incident }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation },
    { record: Service, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Service, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
