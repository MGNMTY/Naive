import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { MeasuresRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_4_1, E4_4_1_6 } from "../../../handles.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { Shipment } from "../../../../../records/types/shipment.record.ts";
import { StockCount } from "../../../../../records/types/stock-count.record.ts";

// APQC PCF 8.0, element 10348, name: "Define key performance measures"
// APQC PCF 8.0, element 10348, definition: "Establishing measures for evaluating the performance of the logistics strategy of the organization. Establish key performance indicators, including the logistics performance index, delivery in full, and delivery on time."
// Ours, printed from the slots below, name: "Define each metric of the storing and moving of goods"
// Ours, printed from the slots below, definition: "Define each metric of the storing and moving of goods, so that how the storing and moving of goods is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by a measures request that activity 4.4.1.6 raises. What is measured is stated by the shipment record and the stock count record. It is worked out by the metric record. The latest reading is the metric reading record. Later readings are compared with nothing, because no record fixes the first reading later ones are compared with. The target, and the bands around it, are stated by the metric record. Who answers for it is stated by the metric record. It starts when the procurement plan record is written or the policy record is written. It reads the procurement plan and policy records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a measures request."
export const e4_4_1_6: Element = {
  id: "4.4.1.6", level: 4, parent: E4_4_1,
  pcf_id: 10348,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(MetricTemplate, { of: Shipment, words: "the storing and moving of goods" }, {
    question: proposed({ request: MeasuresRequest, raised_by: E4_4_1_6 }, TEMPLATE_DRAFT),
    measured: proposed([{ record: Shipment }, { record: StockCount }], TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no record fixes the first reading later ones are compared with" }, TEMPLATE_DRAFT),
    target: proposed({ record: Metric }, TEMPLATE_DRAFT),
    owner: proposed({ record: Metric }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MeasuresRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ProcurementPlan, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
