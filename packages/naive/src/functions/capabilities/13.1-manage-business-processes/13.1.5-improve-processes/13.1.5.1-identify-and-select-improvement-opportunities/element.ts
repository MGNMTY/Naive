import { E13_1_5, E13_1_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, GovernanceApproachDecision, ImprovementOpportunitiesComputation } from "../../../../shared/owed.ts";
import { BenchmarkComparison } from "../../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../../records/types/process-improvement.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";

// APQC PCF 8.0, element 16397, name: "Identify and select improvement opportunities"
// APQC PCF 8.0, element 16397, definition: "Helping a process owner to identify, analyze, and improve existing business processes within an organization to meet new goals and objectives."
// Ours, printed from the slots below, name: "Find and choose each idea for making a process better"
// Ours, printed from the slots below, definition: "Find and choose each idea for making a process better, so that a good idea for making a process better is not lost, and a weak one is dropped early. The thing itself is stated by improvement opportunities, which activity 13.1.5.1 computes. Who had it is stated by nothing, because code finds it from readings, postmortems and comparisons, so no person had it first. The need it would meet is stated by the goal record and the metric reading record. What it could be worth is stated by the benchmark comparison record. The cheapest way to find out is stated by nothing, because no record says how an improvement is tried out cheaply. Whether it is taken up, kept or dropped is stated by nothing, because no record holds which improvements a person picked. It starts when a reading misses its target, a postmortem names a process condition or a benchmark shows a gap. It reads the process, metric reading, postmortem, benchmark comparison and goal records. It is held to the governance approach and decision rights records. The capabilities agent performs it. It writes the decision record, process improvement and project records."
export const e13_1_5_1: Element = {
  id: "13.1.5.1", level: 4, parent: E13_1_5,
  pcf_id: 16397,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("find and choose", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: Process, words: "making a process better" }, {
    what: proposed({ computed: ImprovementOpportunitiesComputation, from: E13_1_5_1 }, TEMPLATE_DRAFT),
    from: proposed({ none: "code finds it from readings, postmortems and comparisons, so no person had it first" }, TEMPLATE_DRAFT),
    need: proposed([{ record: Goal }, { record: MetricReading }], TEMPLATE_DRAFT),
    worth: proposed({ record: BenchmarkComparison }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record says how an improvement is tried out cheaply" }, TEMPLATE_DRAFT),
    fate: proposed({ none: "no record holds which improvements a person picked" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ProcessImprovement, type: "stored", place: "inside" },
    { record: Project, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: MetricReading, place: "inside" },
    { record: Postmortem, place: "inside" },
    { record: BenchmarkComparison, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: GovernanceApproachDecision, source: E13_1_5 },
    { ref: DecisionRights, source: E13_1_5 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("meet new goals", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
