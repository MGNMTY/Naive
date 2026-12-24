import { E13_7_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 20148, name: "Collect performance data"
// APQC PCF 8.0, element 20148, definition: "Consolidating acquired metrics and trends. Provide data that can be benchmarked against historical data."
// Ours, printed from the slots below, name: "Collect the information about how the business has done"
// Ours, printed from the slots below, definition: "Collect the information about how the business has done, so that anyone who may see it can rely on what is on record about how the business has done. What it says is stated by the metric reading record. Where it comes from is stated by the metric record and the money summary record. What it is used for is stated by the metric record. That it is right is shown by the metric reading record. Who may see and change it is stated by nothing, because nothing written says who may see a reading. How long it is kept is stated by nothing, because a reading is kept for good and carries no end date. It starts when the metric record is written. It reads the metric and money summary records. The capabilities agent performs it. It writes the metric reading record."
export const e13_7_3_3: Element = {
  id: "13.7.3.3", level: 4, parent: E13_7_3,
  pcf_id: 20148,
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("collect", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InformationTemplate, { of: MetricReading, words: "how the business has done" }, {
    holds: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    source: proposed([{ record: Metric }, { record: MoneySummary }], TEMPLATE_DRAFT),
    used_for: proposed({ record: Metric }, TEMPLATE_DRAFT),
    correct: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    access: proposed({ none: "nothing written says who may see a reading" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a reading is kept for good and carries no end date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: MetricReading, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
