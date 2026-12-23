import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapacityUtilization, CapacityUtilizationComputation, StockPosition, StockPositionComputation, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_5, E4_1_5_12, E4_4_3_1 } from "../../../handles.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";

// APQC PCF 8.0, element 10263, name: "Manage capacity utilization"
// APQC PCF 8.0, element 10263, definition: "Determining the capacity utilization of the organization's production process. Realize the extent to which an enterprise uses its installed productive capacity (i.e., the relationship between output and the potential output if capacity was fully used)."
// Ours, printed from the slots below, name: "Track each metric of the use of storage space and transport"
// Ours, printed from the slots below, definition: "Track each metric of the use of storage space and transport, so that how the use of storage space and transport is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by stock position, which activity 4.4.3.1 computes and the shipment record. It is worked out by the metric record. The latest reading is capacity utilization, which activity 4.1.5.12 computes. Later readings are compared with the metric reading record. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when a demand forecast is recorded, a destination is added, a partner is added or dispatch plan attainment falls below its line. It reads the lease, stock position and shipment records. It is held to the function switch record. The supply chain agent performs it. It computes capacity utilization."
export const e4_1_5_12: Element = {
  id: "4.1.5.12", level: 4, parent: E4_1_5,
  pcf_id: 10263,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("track", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Lease, words: "the use of storage space and transport" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed([{ computed: StockPositionComputation, from: E4_4_3_1 }, { record: Shipment }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: CapacityUtilizationComputation, from: E4_1_5_12 }, TEMPLATE_DRAFT),
    baseline: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: CapacityUtilization, type: "computed", place: "inside", by: CapacityUtilizationComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: StockPosition, place: "inside" },
    { record: Shipment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
