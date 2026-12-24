import { E13_10_2_3 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, SustainabilityPolicyDecision, SustainabilityStatementDocument } from "../../../../../shared/owed.ts";
import { Goal } from "../../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { MoneySummary } from "../../../../../../records/types/money-summary.record.ts";

// APQC PCF 8.0, element 21602, name: "Measure sustainability performance"
// APQC PCF 8.0, element 21602, definition: "Measuring sustainability performance. Setup, collect, and validate sustainability data. Conduct audits and inspections. Evaluate results to requirements and targets. Identify and track resolution of gaps and variances."
// Ours, printed from the slots below, name: "Measure the performance of sustainability work"
// Ours, printed from the slots below, definition: "Measure the performance of sustainability work, so that where sustainability work falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is the sustainability statement record. Why they differ is stated by nothing, because nothing written says why a sustainability figure missed its target. What is done about it is stated by the goal record and the sustainability policy decision. It starts when a period ends or a stakeholder asks about sustainability. It reads the metric reading and money summary records. It is held to the publication policy record. The capabilities agent performs it. It compiles sustainability statement."
export const e13_10_2_3_1: Element = {
  id: "13.10.2.3.1", level: 5, parent: E13_10_2_3,
  pcf_id: 21602,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.56), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "sustainability work" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed({ record: SustainabilityStatementDocument }, TEMPLATE_DRAFT),
    causes: proposed({ none: "nothing written says why a sustainability figure missed its target" }, TEMPLATE_DRAFT),
    answer: proposed([{ record: Goal }, { decision: SustainabilityPolicyDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityStatementDocument, type: "compiled", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["compiled"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MetricReading, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
