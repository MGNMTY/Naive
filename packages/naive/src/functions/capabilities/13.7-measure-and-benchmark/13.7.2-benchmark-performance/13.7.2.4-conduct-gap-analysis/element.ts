import { E13_7_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { PerformanceAssessment } from "../../../../../records/types/performance-assessment.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";

// APQC PCF 8.0, element 11087, name: "Conduct gap analysis"
// APQC PCF 8.0, element 11087, definition: "Examining performance against benchmarked organizations or entities. Determine how much performance needs to change to meet expectations. Reach strategic goals."
// Ours, printed from the slots below, name: "Analyze the performance of work that others do better"
// Ours, printed from the slots below, definition: "Analyze the performance of work that others do better, so that where work that others do better falls short is seen while there is still time to act. What was expected is stated by the benchmark comparison record. What happened is stated by the benchmark comparison record. How far apart the two are is the benchmark comparison record. Why they differ is stated by nothing, because the comparison shows how large the gap is and not why it is there. What is done about it is stated by the organizational change record. It starts when a measure has a year of readings or the benchmark review falls due. It reads the benchmark comparison record. It is held to the rule that only public sources are used. The capabilities agent performs it. It writes the benchmark comparison, performance assessment and process improvement records."
export const e13_7_2_4: Element = {
  id: "13.7.2.4", level: 4, parent: E13_7_2,
  pcf_id: 11087,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.55), content: proposed("analyze", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PerformanceTemplate, { of: BenchmarkComparison, words: "work that others do better" }, {
    expected: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    happened: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    gap: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    causes: proposed({ none: "the comparison shows how large the gap is and not why it is there" }, TEMPLATE_DRAFT),
    answer: proposed({ record: OrganizationalChange }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BenchmarkComparison, type: "stored", place: "inside" }, { record: PerformanceAssessment, type: "stored", place: "inside" }, { record: ProcessImprovement, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: BenchmarkComparison, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet expectations", DEFINITION_CUE, 0.95, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
