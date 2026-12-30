import { E13, E13_7_3_5, E13_7_3_8 } from "../handles.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../metamodel/element.ts";
import { PerformanceTemplate } from "../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { PerformanceReportDocument, PerformanceTrendsComputation } from "../../shared/owed.ts";
import { BenchmarkComparison } from "../../../records/types/benchmark-comparison.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { OrganizationalChange } from "../../../records/types/organizational-change.record.ts";

// APQC PCF 8.0, element 21584, name: "Measure and benchmark"
// APQC PCF 8.0, element 21584, definition: "Defining and managing measurement and benchmarking. Measure and benchmark the performance of internal processes, as well as the organization as a whole."
// Ours, printed from the slots below, name: "Measure the performance of the business as a whole"
// Ours, printed from the slots below, definition: "Measure the performance of the business as a whole, so that where the business as a whole falls short is seen while there is still time to act. What was expected is stated by the metric record. What happened is stated by the metric reading record. How far apart the two are is the benchmark comparison record and performance trends, which activity 13.7.3.5 computes. Why they differ is stated by the performance report record. What is done about it is stated by the organizational change record and the request record that activity 13.7.3.8 writes. It starts when a goal is accepted, any process group asks for a new measure, a measure has a year of readings, the benchmark review falls due or a measure's frequency comes due. It reads the venture goal, industry anatomy, goal, money summary and strategic initiative records. It is held to the values record and the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison, organizational change, process improvement, process, project, project stakeholder register, metric reading, metric, performance assessment, request and decision record records. It records the benchmark sources decision. It compiles performance report."
export const e13_7: Element = {
  id: "13.7", level: 2, parent: E13,
  pcf_id: 21584,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.75, ["stable"]), content: proposed("measure", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: Metric, words: "the business as a whole" }, {
    expected: proposed({ record: Metric }, TEMPLATE_DRAFT),
    happened: proposed({ record: MetricReading }, TEMPLATE_DRAFT),
    gap: proposed([{ record: BenchmarkComparison }, { computed: PerformanceTrendsComputation, from: E13_7_3_5 }], TEMPLATE_DRAFT),
    causes: proposed({ record: PerformanceReportDocument }, TEMPLATE_DRAFT),
    answer: proposed([{ record: OrganizationalChange }, { record: Request, writer: E13_7_3_8 }], TEMPLATE_DRAFT),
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
