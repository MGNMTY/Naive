// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E13, E13_7_2_5, E13_7_3_5, E13_7_3_8 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PerformanceTrendsComputation = owed("performance-trends", "computation", "a computation with no module yet");
const PerformanceReportDocument = owed("performance-report", "document-kind", "a document kind with no module yet", "performance report");
const ChangeAsked = owed("change", "request", "a request kind with no module yet", "change");
const ImprovementRequest = owed("improvement", "request", "a request kind with no module yet", "improvement");

// APQC PCF 8.0, element 21584, name: "Measure and benchmark"
// APQC PCF 8.0, element 21584, definition: "Defining and managing measurement and benchmarking. Measure and benchmark the performance of internal processes, as well as the organization as a whole."
// Ours, printed from the slots below, name: "Measure the performance of the business as a whole"
// Ours, printed from the slots below, definition: "Measure the performance of the business as a whole, so that where the business as a whole falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is the benchmark comparison record and performance trends, which activity 13.7.3.5 computes. Why they differ is stated by the performance report record. What is done about it is stated by a change request that activity 13.7.2.5 raises and an improvement request that activity 13.7.3.8 raises. It starts when a goal is accepted, any process group asks for a new measure, a measure has a year of readings, the benchmark review falls due or a measure's frequency comes due. It reads the venture goal, process, industry anatomy, goal, money summary and strategic initiative records. It is held to the values record and the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison, metric reading and metric records. It records the benchmark sources decision. It raises a change request and an improvement request. It computes performance trends. It compiles performance report."
export const e13_7: Element = {
  id: "13.7", level: 2, parent: E13,
  pcf_id: 21584,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "the business as a whole" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed([{ record: BenchmarkComparison }, { computed: PerformanceTrendsComputation, from: E13_7_3_5 }], TEMPLATE_DRAFT),
    causes: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed([{ request: ChangeAsked, raised_by: E13_7_2_5 }, { request: ImprovementRequest, raised_by: E13_7_3_8 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
