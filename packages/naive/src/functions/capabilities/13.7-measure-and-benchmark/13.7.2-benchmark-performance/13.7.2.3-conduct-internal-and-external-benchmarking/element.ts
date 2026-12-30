import { E13_7_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BenchmarkSourcesDecision, CapabilitiesAgent, PublicSourcesOnlyControl } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";

// APQC PCF 8.0, element 11085, name: "Conduct internal and external benchmarking"
// APQC PCF 8.0, element 11085, definition: "Benchmarking internal processes and against external competitors."
// Ours, printed from the slots below, name: "Gather the information about how other teams and businesses do on the same figures"
// Ours, printed from the slots below, definition: "Gather the information about how other teams and businesses do on the same figures, so that anyone who may see it can rely on what is on record about how other teams and businesses do on the same figures. What it says is stated by the benchmark comparison record. Where it comes from is stated by the benchmark comparison record. What it is used for is stated by the metric record. That it is right is shown by the benchmark comparison record. Who may see and change it is stated by nothing, because the figures come from public sources and nothing limits who may read them. How long it is kept is stated by nothing, because a comparison is kept for good and carries no end date. It starts when the metric record is written or the benchmark sources decision is taken. It reads the metric, metric reading and benchmark sources records. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison record."
export const e13_7_2_3: Element = {
  id: "13.7.2.3", level: 4, parent: E13_7_2,
  pcf_id: 11085,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.43), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: BenchmarkComparison, words: "how other teams and businesses do on the same figures" }, {
    holds: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    source: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    used_for: proposed({ record: Metric }, TEMPLATE_DRAFT),
    correct: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    access: proposed({ none: "the figures come from public sources and nothing limits who may read them" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "a comparison is kept for good and carries no end date" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Metric, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: BenchmarkSourcesDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: PublicSourcesOnlyControl, source: E13_7_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
