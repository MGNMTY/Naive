import { E8_7_4_3, E8_7_4_4, E8_7_6, E8_7_6_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChangeAsked, InfrastructureCapacityComputation, ItAgent, OperationsHealth, OperationsHealthComputation } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";

// APQC PCF 8.0, element 20909, name: "Manage infrastructure performance and capacity"
// APQC PCF 8.0, element 20909, definition: "Managing the performance and capacity of infrastructure by using key performance indicators to routinely track the performance and capacity levels. Review performance. Evaluate the efficiency and effectiveness of the infrastructure."
// Ours, printed from the slots below, name: "Track the performance of the IT infrastructure under load"
// Ours, printed from the slots below, definition: "Track the performance of the IT infrastructure under load, so that where the IT infrastructure under load falls short is seen while there is still time to act. What was expected is stated by infrastructure capacity, which activity 8.7.4.3 computes. What happened is stated by the metric reading record. How far apart the two are is operations health, which activity 8.7.6.4 computes. Why they differ is stated by the incident record. What is done about it is stated by a change request that activity 8.7.4.4 raises. It starts when the metric record is written. It reads the configuration item, fixed asset and metric records. The IT agent performs it. It writes the metric reading record. It computes operations health."
export const e8_7_6_4: Element = {
  id: "8.7.6.4", level: 4, parent: E8_7_6,
  pcf_id: 20909,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: ConfigurationItem, words: "the IT infrastructure under load" }, {
    expected: proposed({ computed: InfrastructureCapacityComputation, from: E8_7_4_3 }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ computed: OperationsHealthComputation, from: E8_7_6_4 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Incident }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeAsked, raised_by: E8_7_4_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: OperationsHealth, type: "computed", place: "inside", by: OperationsHealthComputation },
    { record: MetricReading, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Metric, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
